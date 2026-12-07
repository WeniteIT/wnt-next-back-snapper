import { RestError } from "@azure/storage-blob";
import { IFormsPayload, IFormsPayloadAnswers, IMatchData } from "../interfaces";
import {
  getResultsContainer,
  LEGACY_FORMS_BLOB,
  MATCHES_BLOB,
} from "./blobStorage";

/*
 * All matches live in a single blob (MATCHES_BLOB) as a JSON array of raw,
 * unfiltered matches with fixed running ids. If it does not exist yet, it is
 * built once from the legacy layout (Forms export + one blob per match).
 * The legacy blobs are left untouched as a backup.
 */

const MAX_WRITE_ATTEMPTS = 5;
const DOWNLOAD_CONCURRENCY = 32;

interface StoreSnapshot {
  matches: IMatchData[];
  etag: string;
}

export interface NewMatch {
  player1: string;
  player2: string;
  score1: number;
  score2: number;
  comment: string;
}

function isStatus(error: unknown, ...codes: number[]) {
  return error instanceof RestError && codes.includes(error.statusCode ?? 0);
}

function byDate(a: IMatchData, b: IMatchData) {
  return new Date(a.date).getTime() - new Date(b.date).getTime();
}

function normalize(match: IMatchData, id: string): IMatchData {
  return {
    id,
    date: match.date,
    player1: { name: match.player1.name, score: +match.player1.score, points: 0 },
    player2: { name: match.player2.name, score: +match.player2.score, points: 0 },
    comment: match.comment ?? "",
  };
}

async function readStore(): Promise<StoreSnapshot | null> {
  const blob = getResultsContainer().getBlockBlobClient(MATCHES_BLOB);
  try {
    const response = await blob.download();
    const chunks: Buffer[] = [];
    for await (const chunk of response.readableStreamBody!) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return {
      matches: JSON.parse(Buffer.concat(chunks).toString("utf8")),
      etag: response.etag!,
    };
  } catch (error) {
    if (isStatus(error, 404)) return null;
    throw error;
  }
}

async function writeStore(
  matches: IMatchData[],
  condition: { ifMatch: string } | { ifNoneMatch: "*" }
) {
  const json = JSON.stringify(matches);
  await getResultsContainer()
    .getBlockBlobClient(MATCHES_BLOB)
    .upload(json, Buffer.byteLength(json), {
      blobHTTPHeaders: { blobContentType: "application/json" },
      conditions: condition,
    });
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, worker)
  );
  return results;
}

/** Reads the old layout: Forms export plus one blob per match. */
async function readLegacyMatches(): Promise<IMatchData[]> {
  const container = getResultsContainer();
  const numbered: IMatchData[] = [];
  const unnumbered: IMatchData[] = [];

  const forms: IFormsPayload = JSON.parse(
    (
      await container.getBlockBlobClient(LEGACY_FORMS_BLOB).downloadToBuffer()
    ).toString()
  );
  for (const item of forms.value) {
    const answers = JSON.parse(item.answers) as IFormsPayloadAnswers[];
    numbered.push({
      id: item.id.toString(),
      date: item.submitDate,
      player1: { name: answers[0].answer1, score: +answers[2].answer1, points: 0 },
      player2: { name: answers[1].answer1, score: +answers[3].answer1, points: 0 },
      comment: answers[4].answer1,
    });
  }

  const names: string[] = [];
  for await (const blob of container.listBlobsFlat()) {
    if (blob.name !== LEGACY_FORMS_BLOB && blob.name !== MATCHES_BLOB) {
      names.push(blob.name);
    }
  }
  const blobs = await mapWithConcurrency(names, DOWNLOAD_CONCURRENCY, async (name) =>
    JSON.parse(
      (await container.getBlockBlobClient(name).downloadToBuffer()).toString()
    ) as IMatchData
  );
  for (const match of blobs) {
    const target = /^\d+$/.test(String(match.id)) ? numbered : unnumbered;
    target.push(normalize(match, String(match.id)));
  }

  // Matches saved with a UUID id get running numbers after the highest id.
  let lastId = numbered.reduce((max, m) => Math.max(max, Number(m.id)), 0);
  for (const match of unnumbered.sort(byDate)) {
    numbered.push({ ...match, id: String(++lastId) });
  }

  return numbered.sort(byDate);
}

/** Builds MATCHES_BLOB from the legacy layout. Safe if run concurrently. */
async function migrate(): Promise<IMatchData[]> {
  const matches = await readLegacyMatches();
  try {
    await writeStore(matches, { ifNoneMatch: "*" });
    console.info(`Migrated ${matches.length} matches into ${MATCHES_BLOB}`);
    return matches;
  } catch (error) {
    // Another instance migrated first: use its result.
    if (isStatus(error, 409, 412)) return (await readStore())!.matches;
    throw error;
  }
}

/** All raw matches (unfiltered, without points), oldest first. */
export async function loadMatches(): Promise<IMatchData[]> {
  const store = await readStore();
  return store ? store.matches : migrate();
}

/** Appends a match with the next running id. Retries on concurrent writes. */
export async function appendMatch(input: NewMatch): Promise<IMatchData> {
  for (let attempt = 1; ; attempt++) {
    const store = await readStore();
    if (!store) {
      await migrate();
      continue;
    }

    const lastId = store.matches.reduce(
      (max, m) => Math.max(max, Number(m.id) || 0),
      0
    );
    const match: IMatchData = {
      id: String(lastId + 1),
      date: new Date().toISOString(),
      player1: { name: input.player1, score: input.score1, points: 0 },
      player2: { name: input.player2, score: input.score2, points: 0 },
      comment: input.comment,
    };

    try {
      await writeStore([...store.matches, match], { ifMatch: store.etag });
      return match;
    } catch (error) {
      if (isStatus(error, 412) && attempt < MAX_WRITE_ATTEMPTS) continue;
      throw error;
    }
  }
}

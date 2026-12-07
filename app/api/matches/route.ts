import { NextResponse } from "next/server";
import { getMatchData, invalidateMatchData } from "../../_components/getMatchData";
import { appendMatch } from "../../_components/matchStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await getMatchData());
  } catch (error) {
    console.error("Loading matches failed", error);
    return NextResponse.json(
      { message: "Matches konnten nicht geladen werden." },
      { status: 500 }
    );
  }
}

function parseScore(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const score = Number(value);
  return Number.isInteger(score) && score >= 0 ? score : null;
}

function badRequest(message: string) {
  return NextResponse.json({ message }, { status: 400 });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return badRequest("Ungültige Anfrage.");
  }

  const player1 = String(body.player1 ?? "").trim();
  const player2 = String(body.player2 ?? "").trim();
  const score1 = parseScore(body.score1);
  const score2 = parseScore(body.score2);
  const comment = String(body.comment ?? "").trim();

  if (!player1 || !player2) {
    return badRequest("Bitte beide Spieler angeben.");
  }
  if (player1.toLowerCase() === player2.toLowerCase()) {
    return badRequest("Die Spieler müssen verschieden sein.");
  }
  if (score1 === null || score2 === null) {
    return badRequest("Tore müssen ganze Zahlen ab 0 sein.");
  }
  if (score1 === score2) {
    return badRequest("Ein Unentschieden ist nicht möglich.");
  }

  try {
    await appendMatch({ player1, player2, score1, score2, comment });
  } catch (error) {
    console.error("Saving match failed", error);
    return NextResponse.json(
      { message: "Speichern fehlgeschlagen. Bitte später erneut versuchen." },
      { status: 500 }
    );
  }

  invalidateMatchData();

  return NextResponse.json(
    { message: `Gespeichert: ${player1} ${score1} : ${score2} ${player2}` },
    { status: 201 }
  );
}

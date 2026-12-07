import { IMatchData } from "../interfaces";
import { withPoints } from "./StatisticUtils";
import { loadMatches } from "./matchStore";

const CACHE_TTL_MS = 60 * 1000;

let cache: { data: Promise<IMatchData[]>; expires: number } | null = null;

/** Drops the in-memory cache, e.g. after a new match was saved. */
export function invalidateMatchData() {
  cache = null;
}

/**
 * Filtered matches with points, oldest first. Cached for CACHE_TTL_MS per
 * server instance; concurrent callers share one load, failures aren't cached.
 */
export function getMatchData(): Promise<IMatchData[]> {
  if (cache && cache.expires > Date.now()) return cache.data;
  const data = processMatchData();
  cache = { data, expires: Date.now() + CACHE_TTL_MS };
  data.catch(() => {
    if (cache?.data === data) cache = null;
  });
  return data;
}

// Players who left; their matches are excluded from all statistics.
const EXCLUDED_PLAYERS = new Set(["Ole", "Toni", "Michi", "Hossein", "Denis"]);

function isValidMatch(match: IMatchData) {
  const { player1, player2 } = match;
  return (
    !EXCLUDED_PLAYERS.has(player1.name) &&
    !EXCLUDED_PLAYERS.has(player2.name) &&
    match.comment?.toUpperCase() !== "DEBUG" &&
    player1.name !== "" &&
    player2.name !== "" &&
    player1.name !== player2.name &&
    player1.score !== player2.score
  );
}

async function processMatchData(): Promise<IMatchData[]> {
  const matches = (await loadMatches())
    .filter(isValidMatch)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  return withPoints(matches);
}

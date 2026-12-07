"use client";

import { useParams } from "next/navigation";
import { useMatchData } from "@/app/_components/useMatchData";
import { ErrorState } from "@/app/_components/common/QueryState";
import { resolvePlayerName } from "@/app/_components/StatisticUtils";
import { PlayerPage } from "./_PlayerPage";

export default function PlayerPageRoute() {
  const params = useParams<{ player: string }>();
  const { data, error } = useMatchData();

  if (error && !data) return <ErrorState error={error} />;

  // Until data is there, show the name as it appears in the URL.
  const urlName = decodeURIComponent(params.player);
  const player = data ? resolvePlayerName(data, urlName) : urlName;
  return <PlayerPage data={data} player={player} />;
}

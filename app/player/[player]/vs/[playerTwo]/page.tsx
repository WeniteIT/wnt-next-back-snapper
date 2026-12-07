"use client";

import { useParams } from "next/navigation";
import BaseSection from "@/app/_components/common/BaseSection";
import IconText from "@/app/_components/common/IconText";
import { useMatchData } from "@/app/_components/useMatchData";
import {
  ErrorState,
  Shimmer,
  SkeletonRows,
} from "@/app/_components/common/QueryState";
import MatchCard from "@/app/_components/match/MatchCard";
import { PlayerSummaryCard } from "@/app/_components/player/PlaySummaryCard";
import { MdOutlineWorkHistory } from "react-icons/md";
import { calculateScore, resolvePlayerName } from "@/app/_components/StatisticUtils";
import BreadCrump from "@/app/_components/common/BreadCrump";

export default function VersusPage() {
  const props = useParams<{ player: string; playerTwo: string }>();

  const { data, error } = useMatchData();

  if (error && !data) return <ErrorState error={error} />;

  // Until data is there, show the names as they appear in the URL.
  const resolve = (name: string) => {
    const urlName = decodeURIComponent(name);
    return data ? resolvePlayerName(data, urlName) : urlName;
  };
  const player1 = resolve(props.player);
  const player2 = resolve(props.playerTwo);

  const playersData = (data ?? [])
    .filter(
      (match) =>
        (match.player1.name === player1 && match.player2.name === player2) ||
        (match.player2.name === player1 && match.player1.name === player2)
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const ratings = calculateScore(data ?? []);

  return (
    <>
      <div className="flex w-full flex-col gap-3">
        <BreadCrump label={["Home", "Player", `${player1} vs ${player2}`]} />
        <div className="flex gap-3">
          <PlayerSummaryCard
            playerName={player1}
            playersData={data && playersData}
            currentRating={ratings[player1]}
          />
          <PlayerSummaryCard
            playerName={player2}
            playersData={data && playersData}
            currentRating={ratings[player2]}
          />
        </div>
        <BaseSection
          label={
            <IconText
              icon={
                <MdOutlineWorkHistory className="primary-text text-large" />
              }
              text={`Match History`}
            />
          }
          info={
            data ? (
              `${playersData.length} matches`
            ) : (
              <Shimmer className="h-5 w-24" />
            )
          }
        >
          <>
            {!data && <SkeletonRows count={6} />}
            {playersData.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
            {data && playersData.length === 0 && (
              <div className="text-center">Noch keine Matches gegeneinander</div>
            )}
          </>
        </BaseSection>
      </div>
    </>
  );
}

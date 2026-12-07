"use client";

import { getLeague } from "@/app/leaderboard/leagueUtils";
import { RiGameFill } from "react-icons/ri";
import BaseSection from "../common/BaseSection";
import IconText from "../common/IconText";
import { _AnimatedNumber } from "../common/_AnimatedNumbers";
import StatisticCard from "../statistic/StatisticCard";
import { IMatchData } from "@/app/interfaces";
import { collectWins, collectLosses } from "../StatisticUtils";
import { Shimmer } from "../common/QueryState";

interface IPlayerSummaryCardProps {
  playerName: string;
  /** undefined while loading: labels stay visible, values shimmer. */
  playersData?: IMatchData[];
  /** Current rating; defaults to the rating after the latest given match. */
  currentRating?: number;
}

export function PlayerSummaryCard({
  playerName,
  playersData,
  currentRating,
}: IPlayerSummaryCardProps) {
  const loading = !playersData;
  const matches = playersData ?? [];
  const wins = collectWins(matches)[playerName] ?? 0;
  const losses = collectLosses(matches)[playerName] ?? 0;
  // Same definition as the leaderboard: no losses counts as one.
  const wl = wins / (losses || 1);

  // playersData is sorted newest first: the latest match has the current rating.
  const latest = matches[0];
  const rating =
    currentRating !== undefined
      ? Math.round(currentRating)
      : latest
      ? Math.round(
        latest.player1.name === playerName
          ? latest.player1.points
          : latest.player2.points
        )
      : 0;

  const value = (v: React.ReactNode) => (loading ? <Shimmer /> : v);

  return (
    <div className="flex flex-col gap-2 md:gap-3 md:overflow-hidden">
      <BaseSection>
        <div className="flex flex-col gap-3">
          <StatisticCard
            label={
              <div className="text-large p-1">
                <IconText
                  icon={<RiGameFill className="primary-text text-large" />}
                  text={playerName}
                />
              </div>
            }
            content={
              loading ? (
                <Shimmer className="h-7 w-20" />
              ) : (
                <div className="flex w-full justify-between text-large">
                  <_AnimatedNumber num={rating} />
                  <span className="secondary-text-lighter flex">
                    {getLeague(rating).icon}
                  </span>
                </div>
              )
            }
          />
          <div className="flex gap-3">
            <StatisticCard label="Matches" content={value(matches.length)} />
            <StatisticCard label="W/L" content={value(wl.toFixed(2))} />
          </div>
          <div className="flex gap-3">
            <StatisticCard label="Wins" content={value(wins)} />
            <StatisticCard label="Losses" content={value(losses)} />
          </div>
        </div>
      </BaseSection>
    </div>
  );
}

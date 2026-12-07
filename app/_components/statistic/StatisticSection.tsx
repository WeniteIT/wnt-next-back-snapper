"use client";

import { FaChartLine } from "react-icons/fa";
import { IMatchData, IResult } from "../../interfaces";
import BaseSection from "../common/BaseSection";
import IconText from "../common/IconText";
import StatisticCard from "./StatisticCard";
import {
  calculateScore as findScore,
  findBestWinLoseRatio,
  findHighestElo,
  findLongestWinStreak,
  findLowestElo,
  findMostLosses,
  findMostWins,
  findWorstWinLoseRatio,
} from "../StatisticUtils";
import { _AnimatedNumber } from "../common/_AnimatedNumbers";
import { useMemo } from "react";
import { Shimmer } from "../common/QueryState";

export type TStatisticInfo = "Meiste Siege" | "Meiste Niederlagen" | "Höchste W/L" | "Niedrigste W/L" | "Höchster Punktestand" | "Niedrigster Punktestand" | "Siegeserie";
interface IProps {
  from?: Date;
  to?: Date;
  leftLabel?: string;
  rightLabel?: React.ReactNode;
  altIcon?: React.ReactNode;
  /** undefined while loading: labels stay visible, values shimmer. */
  data?: IMatchData[];
  infos: TStatisticInfo[];
}

export default function StatisticSection({
  from,
  to,
  leftLabel,
  rightLabel,
  altIcon,
  data,
  infos,
}: IProps) {
  const fromTime = from?.getTime();
  const toTime = to?.getTime();
  const stats = useMemo(() => {
    if (!data) return null;
    // `to` is exclusive, e.g. the first day of the next month.
    const filteredDataByDate = data.filter((match) => {
      if (fromTime === undefined || toTime === undefined) return true;
      const time = new Date(match.date).getTime();
      return time >= fromTime && time < toTime;
    });

    const filteredScore = findScore(filteredDataByDate);
    const mostWins = findMostWins(filteredDataByDate);
    const mostLosses = findMostLosses(filteredDataByDate);
    const highestWinLoseRatio = findBestWinLoseRatio(filteredDataByDate);
    const lowestWinLoseRatio = findWorstWinLoseRatio(filteredDataByDate);
    const findHighestScore2 = findHighestElo(filteredScore);
    const findLowestScore2 = findLowestElo(filteredScore);
    const longestWinStreak = findLongestWinStreak(filteredDataByDate);

    return {
      totalMatches: filteredDataByDate.length,
      mostWins,
      mostLosses,
      highestWinLoseRatio,
      lowestWinLoseRatio,
      findHighestScore2,
      findLowestScore2,
      longestWinStreak,
    };
  }, [data, fromTime, toTime]);

  const StatisticInfoMap: Record<TStatisticInfo, IResult> | null = stats && {
    ["Meiste Siege"]: stats.mostWins,
    ["Meiste Niederlagen"]: stats.mostLosses,
    ["Höchste W/L"]: stats.highestWinLoseRatio,
    ["Niedrigste W/L"]: stats.lowestWinLoseRatio,
    ["Höchster Punktestand"]: stats.findHighestScore2,
    ["Niedrigster Punktestand"]: stats.findLowestScore2,
    ["Siegeserie"]: stats.longestWinStreak,
  };

  return (
    <BaseSection
      label={
        <IconText
          icon={altIcon || <FaChartLine className="primary-text text-large" />}
          text={leftLabel}
        />
      }
      info={rightLabel}
    >
      <StatisticCard
        label="Anzahl gespielter Matches"
        content={
          stats ? <_AnimatedNumber num={stats.totalMatches} /> : <Shimmer />
        }
      />

      {infos?.map((info) => (
        <StatisticCard
          key={info}
          label={info}
          result={StatisticInfoMap?.[info]}
          content={<Shimmer className="h-5 w-full max-w-40" />}
        />
      ))}
    </BaseSection>
  );
}

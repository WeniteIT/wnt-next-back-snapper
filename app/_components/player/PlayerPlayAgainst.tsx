"use client";

import { GiSwordwoman } from "react-icons/gi";
import BaseSection from "../common/BaseSection";
import IconText from "../common/IconText";
import { IMatchData } from "@/app/interfaces";

interface PlayerPlayAgainstProps {
  /** undefined while loading: title stays visible, chart shimmers. */
  playersData?: IMatchData[];
  player: string;
}

export function PlayerPlayAgainst({
  playersData,
  player,
}: PlayerPlayAgainstProps) {
  const matches = playersData ?? [];
  const collectedCountPlayedAgainst = matches.reduce((acc, match) => {
    const opponent =
      match.player1.name.toLowerCase() === player.toLowerCase()
        ? match.player2.name
        : match.player1.name;
    acc[opponent] = (acc[opponent] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const collectedCountWinnedAgainst = matches.reduce((acc, match) => {
    const opponent =
      match.player1.name.toLowerCase() === player.toLowerCase()
        ? match.player2.name
        : match.player1.name;
    const isPlayer1 = match.player1.name.toLowerCase() === player.toLowerCase();
    const isPlayer2 = match.player2.name.toLowerCase() === player.toLowerCase();
    if (isPlayer1 && match.player1.score > match.player2.score) {
      acc[opponent] = (acc[opponent] || 0) + 1;
    } else if (isPlayer2 && match.player2.score > match.player1.score) {
      acc[opponent] = (acc[opponent] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const collectedCountPlayedAgainstEntries = Object.entries(
    collectedCountPlayedAgainst
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // Wins against an opponent never exceed matches against them.
  const highestCount = Math.max(
    1,
    ...collectedCountPlayedAgainstEntries.map((entry) => entry[1])
  );
  const barHeight = (count: number) => `${(70 / highestCount) * count}px`;

  return (
    <BaseSection
      label={
        <IconText
          icon={<GiSwordwoman className="primary-text text-large" />}
          text={`Played Against`}
        />
      }
    >
      {!playersData && <div aria-hidden className="shimmer h-70 rounded-lg" />}
      <div
        className={`${
          playersData ? "flex" : "hidden"
        } h-70 max-w-full overflow-x-hidden`}
      >
        {[...collectedCountPlayedAgainstEntries].map(([opponent, count]) => (
          <div
            key={opponent}
            className="flex flex-col items-center justify-start p-1 gap-1 rounded-lg grow max-w-24 basis-0 overflow-hidden "
          >
            <div className="secondary-text-light font-bold">
              {collectedCountWinnedAgainst[opponent] || 0}
            </div>
            <div
              style={{ height: "75px" }}
              className="flex items-end w-full overflow-hidden px-3 secondary rounded-t-lg "
            >
              <div
                title={`${collectedCountWinnedAgainst[opponent] || 0} wins against ${opponent}`}
                style={{
                  height: barHeight(collectedCountWinnedAgainst[opponent] || 0),
                }}
                className="w-full rounded-t-lg transition-all duration-300 primary-light "
              ></div>
            </div>
            <div
              style={{ height: "75px" }}
              className="flex items-start w-full overflow-hidden secondary rounded-b-lg px-3"
            >
              <div
                title={`${count} matches against ${opponent}`}
                style={{ height: barHeight(count) }}
                className="w-full primary rounded-b-lg transition-all duration-300"
              ></div>
            </div>
            <div className="secondary-text-light font-bold">{count}</div>
            <span className="font-bold mt-6 overflow-hidden">{opponent}</span>
          </div>
        ))}
      </div>
    </BaseSection>
  );
}

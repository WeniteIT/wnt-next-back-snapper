"use client";

import { IoPieChartSharp } from "react-icons/io5";
import MatchSection from "./_components/match/MatchSection";
import StatisticSection from "./_components/statistic/StatisticSection";
import { useMatchData } from "./_components/useMatchData";
import { ErrorState, Shimmer } from "./_components/common/QueryState";

export default function Home() {
  const { data, error } = useMatchData();

  if (error && !data) return <ErrorState error={error} />;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const currentMonthLabel = new Intl.DateTimeFormat("de-DE", {
    month: "long",
    year: "numeric",
  }).format(now);
  const firstGameDate = data?.length ? new Date(data[0].date) : null;

  return (
    <>
      <div className="flex flex-col gap-2 md:gap-3 flex-1 md:overflow-hidden h-full">
        <StatisticSection
          data={data}
          from={startOfMonth}
          to={startOfNextMonth}
          leftLabel="Aktueller Monat"
          rightLabel={currentMonthLabel}
          infos={[
            "Höchste W/L",
            "Meiste Siege",
            "Siegeserie",
            "Niedrigste W/L",
            "Meiste Niederlagen",
          ]}
          altIcon={<IoPieChartSharp className="primary-text text-large" />}
        />
        <StatisticSection
          infos={[
            "Höchster Punktestand",
            "Höchste W/L",
            "Meiste Siege",
            "Siegeserie",
          ]}
          data={data}
          leftLabel="Gesamtstatistik"
          rightLabel={
            !data ? (
              <Shimmer className="h-5 w-28" />
            ) : firstGameDate ? (
              "seit " + firstGameDate.toLocaleDateString("de-DE")
            ) : undefined
          }
        />
      </div>
      <div className="flex flex-col gap-3 md:gap-5 flex-1 md:overflow-hidden h-full">
        <MatchSection matchData={data} />
      </div>
    </>
  );
}

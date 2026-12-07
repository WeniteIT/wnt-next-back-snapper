"use client";

import { MdOutlineWorkHistory } from "react-icons/md";
import BaseSection from "../_components/common/BaseSection";
import IconText from "../_components/common/IconText";
import MatchCard from "../_components/match/MatchCard";
import { useMatchData } from "../_components/useMatchData";
import { ErrorState, Shimmer, SkeletonRows } from "../_components/common/QueryState";
import BreadCrump from "../_components/common/BreadCrump";

export default function HistoryPage() {
  const { data, error } = useMatchData();

  if (error && !data) return <ErrorState error={error} />;
  const sorted = [...(data ?? [])].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="flex flex-col gap-4 flex-1">
      <BreadCrump label={["Home", "Complete History"]} />
      <BaseSection
        label={
          <IconText
            icon={<MdOutlineWorkHistory className="primary-text text-large" />}
            text="Complete Match History"
          />
        }
        info={data ? `${sorted.length} matches` : <Shimmer className="h-5 w-24" />}
      >
        <>
          {!data && <SkeletonRows count={12} />}
          {sorted.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </>
      </BaseSection>
    </div>
  );
}

import { MdMoreTime, MdOutlineWorkHistory, MdToday } from "react-icons/md";
import { IMatchData } from "../../interfaces";
import BaseSection from "../common/BaseSection";
import IconText from "../common/IconText";
import MatchCard from "./MatchCard";
import RouteButton from "../common/_RouteButton";
import { Shimmer, SkeletonRows } from "../common/QueryState";

function TodayLabel() {
  return (
    <IconText
      icon={<MdToday className="primary-text text-large" />}
      text="Heutige Matches"
    />
  );
}

function HistoryLabel() {
  return (
    <IconText
      icon={<MdOutlineWorkHistory className="primary-text text-large" />}
      text="Vergangene Matches"
    />
  );
}

function AllHistoryButton() {
  return (
    <div className="flex justify-center">
      <RouteButton
        label={
          <>
            Alle anzeigen
            <MdMoreTime />
          </>
        }
        route="/history"
        color="secondary"
      />
    </div>
  );
}

interface IProps {
  /** undefined while loading: headers stay visible, rows shimmer. */
  matchData?: IMatchData[];
}

const MAX_ENTRIES = 6;

export default function MatchSection({ matchData }: IProps) {
  if (!matchData) {
    return (
      <>
        <BaseSection
          label={<TodayLabel />}
          info={<Shimmer className="h-5 w-24" />}
        >
          <SkeletonRows count={2} />
        </BaseSection>
        <BaseSection
          label={<HistoryLabel />}
          info={<Shimmer className="h-5 w-40" />}
        >
          <SkeletonRows count={MAX_ENTRIES - 2} />
          <AllHistoryButton />
        </BaseSection>
      </>
    );
  }

  const todaysData = matchData
    .filter(
      (match) =>
        new Date(match.date).getDate() === new Date().getDate() &&
        new Date(match.date).getMonth() === new Date().getMonth() &&
        new Date(match.date).getFullYear() === new Date().getFullYear()
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const dataWithoutToday = matchData
    .filter(
      (match) =>
        new Date(match.date).getDate() !== new Date().getDate() ||
        new Date(match.date).getMonth() !== new Date().getMonth() ||
        new Date(match.date).getFullYear() !== new Date().getFullYear()
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const ALL_HISTORY = MAX_ENTRIES - todaysData.length;
  return (
    <>
      {/* {todaysData.length > 0 && ( */}
        <BaseSection
          label={<TodayLabel />}
          info={`${todaysData.length} Matches`}
        >
          <>
            {todaysData.slice(0, MAX_ENTRIES).map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          {todaysData.length === 0 && <div className="text-center">Keine heutigen Matches</div>}
          </>
        </BaseSection>
      {/* )} */}
      {ALL_HISTORY > 0 && (
        <BaseSection
          label={<HistoryLabel />}
          info={`${matchData.length} Matches insgesamt`}
        >
          <>
            {dataWithoutToday.slice(0, ALL_HISTORY).map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
            <AllHistoryButton />
          </>
        </BaseSection>
      )}
    </>
  );
}

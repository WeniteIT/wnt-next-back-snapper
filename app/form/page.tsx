"use client";

import { MdAssignmentAdd } from "react-icons/md";
import BaseSection from "../_components/common/BaseSection";
import IconText from "../_components/common/IconText";
import BreadCrump from "../_components/common/BreadCrump";
import { usePlayers } from "../_components/useMatchData";
import { ErrorState } from "../_components/common/QueryState";
import MatchForm from "./MatchForm";

export default function Formpage() {
  const { data: players, error } = usePlayers();

  if (error && !players) return <ErrorState error={error} />;

  return (
    <div className="flex flex-col gap-4 flex-1 w-full">
      <BreadCrump label={["Home", "Record your match"]} />
      <BaseSection
        label={
          <IconText
            icon={<MdAssignmentAdd className="primary-text" />}
            text="Record your match"
          />
        }
      >
        <MatchForm players={players} />
      </BaseSection>
    </div>
  );
}

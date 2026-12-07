"use client";

import { useQueryClient } from "@tanstack/react-query";
import Button from "./_Button";
import BaseSection from "./BaseSection";

/** Placeholder for a single data value that is still loading. */
export function Shimmer({ className = "h-5 w-12" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`shimmer inline-block align-middle rounded-md ${className}`}
    />
  );
}

/** Placeholder rows shaped like the match / statistic cards. */
export function SkeletonRows({ count }: { count: number }) {
  return (
    <div aria-busy="true" aria-label="Lade Daten" className="contents">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="shimmer h-12 rounded-lg" />
      ))}
    </div>
  );
}

export function ErrorState({ error }: { error: Error }) {
  const queryClient = useQueryClient();
  return (
    <div className="flex flex-col flex-1">
      <BaseSection>
        <div className="failure rounded-md p-3 text-smoll">{error.message}</div>
        <div className="flex justify-center">
          <Button
            label="Erneut versuchen"
            onClick={() => queryClient.refetchQueries({ type: "active" })}
          />
        </div>
      </BaseSection>
    </div>
  );
}

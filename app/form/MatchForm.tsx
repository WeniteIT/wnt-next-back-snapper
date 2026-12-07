"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaArrowRight, FaTrophy } from "react-icons/fa";
import { MdSave } from "react-icons/md";
import { useSaveMatch } from "../_components/useMatchData";
import { SkeletonRows } from "../_components/common/QueryState";

/** Every recorded match was played to 10; the loser scores 0–9. */
const WINNING_SCORE = 10;
const LOSER_GOALS = Array.from({ length: WINNING_SCORE }, (_, i) => i);

type Side = "1" | "2";

const legendClass =
  "text-smoll uppercase tracking-wider font-bold secondary-text-light pb-2 w-full";

/** Styling for a clickable tile that wraps a visually hidden radio input. */
function optionClass(selected: boolean, disabled = false) {
  return `flex items-center gap-3 min-h-11 rounded-lg shadow-md transition-all duration-150 overflow-hidden whitespace-nowrap select-none focus-within:ring-2 focus-within:ring-yellow-400 ${
    selected
      ? "primary font-bold scale-[1.02]"
      : disabled
      ? "secondary-lighter opacity-25 cursor-not-allowed"
      : "secondary-lighter hover-primary cursor-pointer active:scale-[0.98]"
  }`;
}

/** Live preview of the result that will be saved. */
function Scoreboard({
  player1,
  player2,
  winner,
  loserGoals,
}: {
  player1: string;
  player2: string;
  winner: Side | null;
  loserGoals: number | null;
}) {
  const score = (side: Side) =>
    winner === side ? WINNING_SCORE : winner && loserGoals !== null ? loserGoals : "–";

  const name = (side: Side, value: string, placeholder: string) => (
    <div
      className={`flex items-center gap-2 min-w-0 ${
        side === "2" ? "justify-end text-right" : ""
      } ${winner === side ? "primary-text font-bold" : ""}`}
    >
      {side === "2" && winner === side && <FaTrophy className="shrink-0" />}
      <span
        className={`truncate ${value ? "" : "secondary-text-lighter italic"}`}
      >
        {value || placeholder}
      </span>
      {side === "1" && winner === side && <FaTrophy className="shrink-0" />}
    </div>
  );

  return (
    <div
      aria-live="polite"
      className="secondary rounded-lg grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 md:gap-8 px-4 md:px-8 py-3 md:py-4 text-normal shadow-md"
    >
      {name("1", player1, "Spieler 1")}
      <div className="flex items-center gap-2 md:gap-4 text-biig font-bold tabular-nums">
        <span className={winner === "1" ? "primary-text" : ""}>{score("1")}</span>
        <span className="secondary-text-lighter">:</span>
        <span className={winner === "2" ? "primary-text" : ""}>{score("2")}</span>
      </div>
      {name("2", player2, "Spieler 2")}
    </div>
  );
}

/** All players as a vertical list of clickable tiles (a radio group). */
function PlayerList({
  name,
  legend,
  players,
  value,
  blocked,
  isWinner,
  align,
  onChange,
}: {
  name: string;
  legend: string;
  /** undefined while loading */
  players?: string[];
  value: string;
  /** Player chosen on the other side; can't play against themselves. */
  blocked: string;
  isWinner: boolean;
  align: "left" | "right";
  onChange: (player: string) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2 min-w-0">
      <legend className={`${legendClass} ${align === "right" ? "text-right" : ""}`}>
        {legend}
      </legend>
      {!players && <SkeletonRows count={8} />}
      {players?.map((player) => {
        const selected = value === player;
        const disabled = blocked === player;
        return (
          <label
            key={player}
            className={`${optionClass(selected, disabled)} px-2 md:px-3 text-normal ${
              align === "right" ? "flex-row-reverse text-right" : ""
            }`}
          >
            <input
              type="radio"
              name={name}
              value={player}
              checked={selected}
              disabled={disabled}
              onChange={() => onChange(player)}
              className="sr-only"
            />
            <span
              aria-hidden
              className={`hidden md:flex shrink-0 size-8 items-center justify-center rounded-full text-smoll font-bold ${
                selected ? "bg-zinc-800 text-yellow-300" : "secondary"
              }`}
            >
              {player.charAt(0).toUpperCase()}
            </span>
            <span className="truncate">{player}</span>
            {selected && isWinner && (
              <FaTrophy
                className={`shrink-0 ${align === "right" ? "mr-auto" : "ml-auto"}`}
                aria-label="Gewinner"
              />
            )}
          </label>
        );
      })}
    </fieldset>
  );
}

/** Middle column: who won, and how many goals the loser scored. */
function ResultPicker({
  winner,
  loserGoals,
  onWinner,
  onLoserGoals,
}: {
  winner: Side | null;
  loserGoals: number | null;
  onWinner: (side: Side) => void;
  onLoserGoals: (goals: number) => void;
}) {
  return (
    <div className="flex flex-col gap-6 w-24 md:w-44">
      <fieldset className="flex flex-col">
        <legend className={`${legendClass} text-center`}>Gewinner</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["1", "2"] as const).map((side) => (
            <label
              key={side}
              title={`Spieler ${side} hat gewonnen`}
              className={`${optionClass(winner === side)} justify-center gap-1 text-normal`}
            >
              <input
                type="radio"
                name="winner"
                value={side}
                checked={winner === side}
                onChange={() => onWinner(side)}
                className="sr-only"
              />
              <span className="sr-only">Spieler {side} hat gewonnen</span>
              {side === "1" && <FaArrowLeft className="text-smoll" aria-hidden />}
              <FaTrophy aria-hidden />
              {side === "2" && <FaArrowRight className="text-smoll" aria-hidden />}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col">
        <legend className={`${legendClass} text-center`}>
          Tore Verlierer
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {LOSER_GOALS.map((goals) => (
            <label
              key={goals}
              className={`${optionClass(loserGoals === goals)} justify-center text-normal tabular-nums`}
            >
              <input
                type="radio"
                name="loserGoals"
                value={goals}
                checked={loserGoals === goals}
                onChange={() => onLoserGoals(goals)}
                className="sr-only"
              />
              {goals}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export default function MatchForm({ players }: { players?: string[] }) {
  const router = useRouter();
  const saveMatch = useSaveMatch();
  const pending = saveMatch.isPending;
  const [player1, setPlayer1] = useState("");
  const [player2, setPlayer2] = useState("");
  const [winner, setWinner] = useState<Side | null>(null);
  const [loserGoals, setLoserGoals] = useState<number | null>(null);
  const missing = [
    !player1 && "Spieler 1",
    !player2 && "Spieler 2",
    !winner && "Gewinner",
    loserGoals === null && "Tore Verlierer",
  ].filter(Boolean);
  const busy = pending || saveMatch.isSuccess;
  const canSubmit = !!players && !busy && missing.length === 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || !winner || loserGoals === null) return;

    const comment = String(
      new FormData(event.currentTarget).get("comment") ?? ""
    );
    saveMatch.mutate(
      {
        player1,
        player2,
        score1: winner === "1" ? WINNING_SCORE : loserGoals,
        score2: winner === "2" ? WINNING_SCORE : loserGoals,
        comment,
      },
      // useSaveMatch refetches the matches first, so the home page
      // already shows the new result when we get there.
      { onSuccess: () => router.push("/") }
    );
  }


  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 md:gap-6 w-full">
      <Scoreboard
        player1={player1}
        player2={player2}
        winner={winner}
        loserGoals={loserGoals}
      />

      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 md:gap-8">
        <PlayerList
          name="player1"
          legend="Spieler 1"
          players={players}
          value={player1}
          blocked={player2}
          isWinner={winner === "1"}
          align="left"
          onChange={setPlayer1}
        />
        <ResultPicker
          winner={winner}
          loserGoals={loserGoals}
          onWinner={setWinner}
          onLoserGoals={setLoserGoals}
        />
        <PlayerList
          name="player2"
          legend="Spieler 2"
          players={players}
          value={player2}
          blocked={player1}
          isWinner={winner === "2"}
          align="right"
          onChange={setPlayer2}
        />
      </div>

      <label className="flex flex-col gap-2">
        <span className={legendClass}>Kommentar (optional)</span>
        <textarea
          name="comment"
          rows={2}
          placeholder="z. B. „Revanche folgt!“"
          className="secondary-lighter rounded-lg p-3 text-smoll w-full border border-zinc-600 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />
      </label>

      {saveMatch.error && (
        <div role="alert" className="failure rounded-lg p-3 text-smoll">
          {saveMatch.error.message}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <button
          type="submit"
          disabled={!canSubmit}
          aria-describedby="submit-hint"
          className={`primary flex items-center justify-center gap-2 p-4 rounded-lg text-normal font-bold shadow-md transition-all disabled:opacity-40 ${
            busy
              ? "cursor-wait"
              : canSubmit
              ? "cursor-pointer hover:brightness-110 active:scale-[0.99]"
              : "cursor-not-allowed"
          }`}
        >
          <MdSave aria-hidden />
          {busy ? "Speichere…" : "Ergebnis speichern"}
        </button>
        <p
          id="submit-hint"
          className="text-smoll secondary-text-light text-center min-h-6"
        >
          {players && missing.length > 0 && `Noch auswählen: ${missing.join(", ")}`}
        </p>
      </div>
    </form>
  );
}

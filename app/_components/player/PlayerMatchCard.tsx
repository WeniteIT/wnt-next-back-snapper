import { FaTrophy } from "react-icons/fa";
import { IMatchData } from "../../interfaces";
import { PlayerLink } from "../common/PlayerLink";

const SCORE_BASE = 1200;

interface IProps {
  match: IMatchData;
  /** The player's previous (older) match, if any. */
  prevMatch?: IMatchData;
  player: string;
}

function sideOf(match: IMatchData, player: string) {
  return match.player1.name.toLowerCase() === player.toLowerCase()
    ? { self: match.player1, opponent: match.player2 }
    : { self: match.player2, opponent: match.player1 };
}

export default function PlayerMatchCard({ match, player, prevMatch }: IProps) {
  const { self, opponent } = sideOf(match, player);
  const won = self.score > opponent.score;
  const previousPoints = prevMatch
    ? sideOf(prevMatch, player).self.points
    : SCORE_BASE;
  const delta = Math.round(self.points - previousPoints);
  const date = new Date(match.date).toLocaleString("de-DE");

  const names = (
    <div className="flex gap-1 min-w-26 md:min-w-36 whitespace-nowrap overflow-hidden items-center">
      <PlayerLink name={opponent.name} />
      <div className="secondary-text-lighter text-smoll">
        ({opponent.points.toFixed(0)})
      </div>
    </div>
  );

  const scores = (
    <div className="secondary flex items-center font-bold gap-1 md:gap-3 justify-center min-w-13 pl-2 md:pl-0 md:min-w-24 text-normal relative ">
      <div
        className={`flex px-2 skew-x-16 absolute -left-2 top-0 bottom-0 ${
          won ? "success" : "failure"
        }`}
      />
      <div className={won ? "primary-text" : ""}>
        {won ? <FaTrophy /> : <div>{self.score}</div>}
      </div>
    </div>
  );

  const slice = 30;
  const comment = (
    <div
      title={match.comment ? `${match.comment} - ${date}` : date}
      className="hidden md:flex text-smoll secondary-text-lighter justify-end flex-1 items-center gap-3 italic whitespace-nowrap text-ellipsis overflow-hidden pr-2"
    >
      {match.comment
        ? `"${
            match.comment.length > slice
              ? match.comment.slice(0, slice) + "..."
              : match.comment
          }"`
        : date}
    </div>
  );

  const points = (
    <div className="flex gap-2 md:gap-3 min-w-15">
      <div className="w-full">{self.points.toFixed(0)}</div>
      <div className={won ? "text-success" : "text-failure"}>
        {`${delta > 0 ? "+" : ""}${delta}`}
      </div>
    </div>
  );

  return (
    <div
      className={`flex gap-1 secondary-lighter rounded-lg shadow-md flex-1 relative overflow-hidden justify-between max-h-10 outline ${
        won ? "outline-success" : "outline-failure ml-3"
      }`}
    >
      <div className={`flex h-20 w-3 ${won ? "success" : "failure"}`}></div>
      <div className="flex text-normal items-center grow md:p-2 pr-5 overflow-hidden gap-2 md:gap-3">
        <div className="flex secondary-text-lighter md:min-w-12">
          {match.id}
        </div>
        {names}
        {points}
        {comment}
      </div>
      {scores}
    </div>
  );
}

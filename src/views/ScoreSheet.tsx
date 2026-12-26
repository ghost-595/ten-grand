import { Fragment, useState } from "react";
import { turnsOfPlayer, type GameState } from "../engine/game.ts";
import { describeTurn, formatPoints } from "./format.ts";
import { TurnDetails } from "./TurnDetails.tsx";

/** Every turn of a game: one row per round, one column per player. Tapping a turn shows its rolls. */
export function ScoreSheet({ players, state }: { players: string[]; state: GameState }) {
  const [openTurn, setOpenTurn] = useState<{ round: number; player: number } | null>(null);
  const roundCount = Math.ceil(state.completedTurns.length / players.length);
  const columns = players.map((_, index) => withRunningTotals(state, index));

  return (
    <div className="score-sheet">
      <table>
        <thead>
          <tr>
            <th scope="col">Round</th>
            {players.map((player) => (
              <th key={player} scope="col">
                {player}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: roundCount }, (_, round) => {
            const openPlayer = openTurn?.round === round ? openTurn.player : null;
            const details = openPlayer === null ? undefined : columns[openPlayer]?.[round];
            return (
              <Fragment key={round}>
                <tr>
                  <th scope="row">{round + 1}</th>
                  {columns.map((turns, player) => {
                    const entry = turns[round];
                    const isOpen = player === openPlayer;
                    return (
                      <td key={player}>
                        {entry && (
                          <button
                            className="turn-score"
                            aria-expanded={isOpen}
                            onClick={() => setOpenTurn(isOpen ? null : { round, player })}
                          >
                            {describeTurn(entry.turn)}
                            <small>{formatPoints(entry.runningTotal)}</small>
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
                {details && openPlayer !== null && (
                  <tr>
                    <td className="turn-details-cell" colSpan={players.length + 1}>
                      <TurnDetails title={`${players[openPlayer]}, round ${round + 1}`} turn={details.turn} />
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            {state.scores.map((score, player) => (
              <td key={player}>{formatPoints(score)}</td>
            ))}
          </tr>
        </tfoot>
      </table>
      {roundCount > 0 && <p className="note">Tap a score to see how it was rolled.</p>}
    </div>
  );
}

function withRunningTotals(state: GameState, playerIndex: number) {
  let runningTotal = 0;
  return turnsOfPlayer(state, playerIndex).map((turn) => {
    runningTotal += turn.points;
    return { turn, runningTotal };
  });
}

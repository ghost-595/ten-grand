import { turnsOfPlayer, type GameState } from "../engine/game.ts";
import { describeTurn, formatPoints } from "./format.ts";

/** Every turn of a game: one row per round, one column per player. */
export function ScoreSheet({ players, state }: { players: string[]; state: GameState }) {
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
          {Array.from({ length: roundCount }, (_, round) => (
            <tr key={round}>
              <th scope="row">{round + 1}</th>
              {columns.map((turns, player) => {
                const turn = turns[round];
                return (
                  <td key={player}>
                    {turn && (
                      <>
                        {turn.text}
                        <small>{formatPoints(turn.runningTotal)}</small>
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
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
    </div>
  );
}

function withRunningTotals(state: GameState, playerIndex: number) {
  let runningTotal = 0;
  return turnsOfPlayer(state, playerIndex).map((turn) => {
    runningTotal += turn.points;
    return { text: describeTurn(turn), runningTotal };
  });
}

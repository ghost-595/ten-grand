import { useEffect, useRef } from "react";
import { turnsOfPlayer, type GameState } from "../engine/game.ts";
import { describeTurn, formatPoints } from "./format.ts";

/** Every player's total, scrolled to keep the current player in view. */
export function Scoreboard({ players, state }: { players: string[]; state: GameState }) {
  const currentCard = useRef<HTMLLIElement>(null);

  useEffect(() => {
    currentCard.current?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [state.currentPlayerIndex]);

  return (
    <ol className="scoreboard" aria-label="Scores">
      {players.map((player, index) => {
        const isCurrent = !state.isOver && index === state.currentPlayerIndex;
        const lastTurn = turnsOfPlayer(state, index).at(-1);
        return (
          <li key={player} ref={isCurrent ? currentCard : null} aria-current={isCurrent}>
            <span className="name">{player}</span>
            <strong>{formatPoints(state.scores[index] ?? 0)}</strong>
            <small>{lastTurn ? describeTurn(lastTurn) : "–"}</small>
          </li>
        );
      })}
    </ol>
  );
}

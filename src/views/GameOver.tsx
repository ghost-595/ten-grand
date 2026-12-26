import type { GameState } from "../engine/game.ts";
import { formatPoints } from "./format.ts";
import { Icon } from "./Icon.tsx";

interface Props {
  state: GameState;
  onPlayAgain: () => void;
  onChangePlayers: () => void;
}

export function GameOver({ state, onPlayAgain, onChangePlayers }: Props) {
  return (
    <>
      <main className="content">
        <section className="panel winner">
          <Icon name="trophy" />
          <h2>{state.winner} wins!</h2>
          <p>{formatPoints(state.highScore)} points</p>
        </section>
      </main>
      <footer className="actions">
        <button className="primary" onClick={onPlayAgain}>
          Play again
        </button>
        <button className="secondary" onClick={onChangePlayers}>
          Change players
        </button>
      </footer>
    </>
  );
}

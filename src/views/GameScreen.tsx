import { useEffect, useMemo, useState, type Dispatch } from "react";
import { getGameState, type Game } from "../engine/game.ts";
import type { DataEvent } from "../storage/updateData.ts";
import { ConfirmDialog, Dialog } from "./Dialog.tsx";
import { GameOver } from "./GameOver.tsx";
import { Icon } from "./Icon.tsx";
import { Scoreboard } from "./Scoreboard.tsx";
import { ScoreSheet } from "./ScoreSheet.tsx";
import { TurnEntry } from "./TurnEntry.tsx";

/** Milliseconds before Undo can be pressed again, so a double tap only undoes one action. */
const undoPause = 750;

interface Props {
  game: Game;
  dispatch: Dispatch<DataEvent>;
  onPlayAgain: (players: string[]) => void;
}

export function GameScreen({ game, dispatch, onPlayAgain }: Props) {
  const state = useMemo(() => getGameState(game), [game]);
  const [openDialog, setOpenDialog] = useState<"scoreSheet" | "quit" | null>(null);
  const closeDialog = () => setOpenDialog(null);

  const [isUndoPaused, setIsUndoPaused] = useState(false);
  useEffect(() => {
    if (!isUndoPaused) return;
    const timer = setTimeout(() => setIsUndoPaused(false), undoPause);
    return () => clearTimeout(timer);
  }, [isUndoPaused]);

  const undo = () => {
    dispatch({ type: "actionUndone" });
    setIsUndoPaused(true);
  };

  return (
    <div className={state.isRedemption ? "screen redemption" : "screen"}>
      <header className="bar">
        <h1>{state.isRedemption ? "Redemption" : "Ten Grand"}</h1>
        <div className="button-group">
          <button className="icon-button" aria-label="Score sheet" onClick={() => setOpenDialog("scoreSheet")}>
            <Icon name="sheet" />
          </button>
          <button
            className="icon-button"
            aria-label="Undo"
            disabled={game.actions.length === 0 || isUndoPaused}
            onClick={undo}
          >
            <Icon name="undo" />
          </button>
          {!state.isOver && (
            <button className="icon-button" aria-label="Quit game" onClick={() => setOpenDialog("quit")}>
              <Icon name="close" />
            </button>
          )}
        </div>
      </header>

      <Scoreboard players={game.players} state={state} />

      {state.isOver ? (
        <GameOver
          state={state}
          onPlayAgain={() => onPlayAgain(game.players)}
          onChangePlayers={() => dispatch({ type: "gameClosed" })}
        />
      ) : (
        // A new key after each action clears the dice picked for the previous roll.
        <TurnEntry
          key={`${game.id}-${game.actions.length}`}
          player={game.players[state.currentPlayerIndex] ?? ""}
          state={state}
          onAction={(action) => dispatch({ type: "actionTaken", action })}
        />
      )}

      {openDialog === "scoreSheet" && (
        <Dialog label="Score sheet" className="sheet" onClose={closeDialog}>
          <header className="bar">
            <h2>Score sheet</h2>
            <button className="text-button" onClick={closeDialog}>
              Done
            </button>
          </header>
          <ScoreSheet players={game.players} state={state} />
        </Dialog>
      )}
      {openDialog === "quit" && (
        <ConfirmDialog
          title="Quit this game?"
          message="The scores so far won’t be saved."
          confirmLabel="Quit game"
          cancelLabel="Keep playing"
          onConfirm={() => dispatch({ type: "gameClosed" })}
          onCancel={closeDialog}
        />
      )}
    </div>
  );
}

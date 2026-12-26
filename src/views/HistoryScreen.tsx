import { useState, type Dispatch } from "react";
import { getGameState, type Game } from "../engine/game.ts";
import type { SavedData } from "../storage/savedData.ts";
import type { DataEvent } from "../storage/updateData.ts";
import { ConfirmDialog } from "./Dialog.tsx";
import { formatPoints } from "./format.ts";
import { Icon } from "./Icon.tsx";
import { ScoreSheet } from "./ScoreSheet.tsx";

interface Props {
  data: SavedData;
  dispatch: Dispatch<DataEvent>;
  onBack: () => void;
}

export function HistoryScreen({ data, dispatch, onBack }: Props) {
  const [openGame, setOpenGame] = useState<Game | null>(null);
  const [gameToDelete, setGameToDelete] = useState<Game | null>(null);

  if (openGame) {
    return (
      <div className="screen">
        <BackBar label="History" title="Score sheet" onBack={() => setOpenGame(null)} />
        <main className="content">
          <ScoreSheet players={openGame.players} state={getGameState(openGame)} />
        </main>
      </div>
    );
  }

  return (
    <div className="screen">
      <BackBar label="Ten Grand" title="History" onBack={onBack} />
      <main className="content">
        {data.history.length === 0 ? (
          <div className="empty">
            <Icon name="trophy" />
            <h2>No finished games</h2>
            <p>Games appear here once someone wins.</p>
          </div>
        ) : (
          <ul className="list" aria-label="Finished games">
            {data.history.map((game) => (
              <li key={game.id} className="history-row">
                <button className="history-game" onClick={() => setOpenGame(game)}>
                  <strong>
                    <Icon name="trophy" /> {getGameState(game).winner}
                  </strong>
                  <span>{standings(game)}</span>
                  <small>{formatDate(game.startedAt)}</small>
                </button>
                <button
                  className="icon-button"
                  aria-label={`Delete game from ${formatDate(game.startedAt)}`}
                  onClick={() => setGameToDelete(game)}
                >
                  <Icon name="trash" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
      {gameToDelete && (
        <ConfirmDialog
          title="Delete this game?"
          message="It will be removed from your history for good."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onConfirm={() => {
            dispatch({ type: "historyGameDeleted", id: gameToDelete.id });
            setGameToDelete(null);
          }}
          onCancel={() => setGameToDelete(null)}
        />
      )}
    </div>
  );
}

function BackBar({ label, title, onBack }: { label: string; title: string; onBack: () => void }) {
  return (
    <header className="bar">
      <button className="text-button" onClick={onBack}>
        <Icon name="back" /> {label}
      </button>
      <h1>{title}</h1>
    </header>
  );
}

function standings(game: Game): string {
  const { scores } = getGameState(game);
  return game.players
    .map((name, i) => ({ name, score: scores[i] ?? 0 }))
    .sort((a, b) => b.score - a.score)
    .map(({ name, score }) => `${name} ${formatPoints(score)}`)
    .join(" · ");
}

function formatDate(time: number): string {
  return new Date(time).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

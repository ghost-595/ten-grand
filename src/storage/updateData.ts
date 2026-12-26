import { getGameState, type Game, type TurnAction } from "../engine/game.ts";
import type { SavedData } from "./savedData.ts";

export type DataEvent =
  | { type: "gameStarted"; id: string; startedAt: number; players: string[] }
  | { type: "actionTaken"; action: TurnAction }
  | { type: "actionUndone" }
  /** A finished game stays in the history; an unfinished one is discarded. */
  | { type: "gameClosed" }
  | { type: "historyGameDeleted"; id: string }
  | { type: "historyImported"; games: Game[] };

export function updateData(data: SavedData, event: DataEvent): SavedData {
  switch (event.type) {
    case "gameStarted": {
      const { id, startedAt, players } = event;
      return { ...data, currentGame: { id, startedAt, players, actions: [] }, lastPlayerNames: players };
    }
    case "actionTaken":
      return updateActions(data, (actions) => [...actions, event.action]);
    case "actionUndone":
      return updateActions(data, (actions) => actions.slice(0, -1));
    case "gameClosed":
      return { ...data, currentGame: null };
    case "historyGameDeleted":
      return { ...data, history: data.history.filter((game) => game.id !== event.id) };
    case "historyImported": {
      const existing = new Set(data.history.map((game) => game.id));
      const added = event.games.filter((game) => !existing.has(game.id));
      return { ...data, history: [...data.history, ...added].sort((a, b) => b.startedAt - a.startedAt) };
    }
  }
}

function updateActions(data: SavedData, change: (actions: TurnAction[]) => TurnAction[]): SavedData {
  if (!data.currentGame) return data;
  const game = { ...data.currentGame, actions: change(data.currentGame.actions) };
  // Undoing the last turn of a finished game takes it back out of the history.
  const otherGames = data.history.filter(({ id }) => id !== game.id);
  return {
    ...data,
    currentGame: game,
    history: getGameState(game).isOver ? [game, ...otherGames] : otherGames,
  };
}

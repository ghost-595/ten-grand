import { getGameState, type Game } from "../engine/game.ts";
import { dieFaces } from "../engine/scoring.ts";

export interface SavedData {
  currentGame: Game | null;
  /** Finished games, newest first. */
  history: Game[];
  /** Names from the most recent game, for filling in the setup screen. */
  lastPlayerNames: string[];
}

export const emptyData: SavedData = { currentGame: null, history: [], lastPlayerNames: [] };

const storageKey = "ten-grand";

type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

export function loadData(store: KeyValueStore): SavedData {
  const json = store.getItem(storageKey);
  if (json === null) return emptyData;
  try {
    return parseData(json);
  } catch (error) {
    console.error("Couldn't load saved games", error);
    // Keep the unreadable data so the next save doesn't destroy it.
    store.setItem(`${storageKey}.unreadable`, json);
    return emptyData;
  }
}

export function saveData(store: KeyValueStore, data: SavedData): void {
  try {
    store.setItem(storageKey, JSON.stringify(data));
  } catch (error) {
    console.error("Couldn't save games", error);
  }
}

/** Parses saved or backed-up data. Throws if it isn't valid. */
export function parseData(json: string): SavedData {
  const data: unknown = JSON.parse(json);
  if (!isRecord(data) || !Array.isArray(data.history) || !isStringArray(data.lastPlayerNames)) {
    throw new Error("Not Ten Grand data");
  }
  const history = data.history.map(parseGame);
  if (!history.every((game) => getGameState(game).isOver)) throw new Error("Unfinished game in history");
  return {
    currentGame: data.currentGame === null ? null : parseGame(data.currentGame),
    history,
    lastPlayerNames: data.lastPlayerNames,
  };
}

function parseGame(value: unknown): Game {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.startedAt !== "number" ||
    !isStringArray(value.players) ||
    !Array.isArray(value.actions) ||
    !value.actions.every(isTurnAction)
  ) {
    throw new Error("Not a Ten Grand game");
  }
  const { id, startedAt, players, actions } = value;
  const game: Game = { id, startedAt, players, actions };
  getGameState(game); // Throws if the actions break the rules.
  return game;
}

function isTurnAction(value: unknown): value is Game["actions"][number] {
  if (!isRecord(value)) return false;
  if (value.type === "bust") return true;
  return (
    (value.type === "rollAgain" || value.type === "endTurn") &&
    isStringArray(value.saving) &&
    value.saving.every((face) => (dieFaces as readonly string[]).includes(face))
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

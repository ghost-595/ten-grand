import { expect, test, vi } from "vitest";
import { getGameState, type TurnAction } from "../src/engine/game.ts";
import { emptyData, loadData, parseData, saveData, type SavedData } from "../src/storage/savedData.ts";
import { updateData } from "../src/storage/updateData.ts";
import { bust, makeGame, rollAgain, score8000 } from "./helpers.ts";

function fakeStore(initial: Record<string, string> = {}) {
  const items = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}

const started = updateData(emptyData, { type: "gameStarted", id: "g1", startedAt: 1, players: ["A", "B"] });
const play = (data: SavedData, ...actions: TurnAction[]) =>
  actions.reduce((current, action) => updateData(current, { type: "actionTaken", action }), data);
const finished = play(started, score8000, bust, score8000, bust);

test("restores a game in progress", () => {
  const store = fakeStore();
  saveData(store, play(started, rollAgain("hundred")));
  const { currentGame, lastPlayerNames } = loadData(store);
  expect(getGameState(currentGame!).currentTurn.atRiskPoints).toBe(100);
  expect(lastPlayerNames).toEqual(["A", "B"]);
});

test("undo steps back through turns", () => {
  const undone = updateData(play(started, rollAgain("hundred"), bust), { type: "actionUndone" });
  const state = getGameState(undone.currentGame!);
  expect(state.currentPlayerIndex).toBe(0);
  expect(state.currentTurn.atRiskPoints).toBe(100);
});

test("a finished game joins the history until undone", () => {
  expect(finished.history).toHaveLength(1);
  const undone = updateData(finished, { type: "actionUndone" });
  expect(undone.history).toHaveLength(0);
  const closed = updateData(play(undone, bust), { type: "gameClosed" });
  expect(closed.currentGame).toBeNull();
  expect(closed.history).toHaveLength(1);
});

test("quitting an unfinished game discards it", () => {
  const closed = updateData(play(started, bust), { type: "gameClosed" });
  expect(closed).toEqual({ ...emptyData, lastPlayerNames: ["A", "B"] });
});

test("importing a backup skips games already in the history", () => {
  const older = { ...makeGame(["C", "D"], score8000, bust, score8000, bust), startedAt: 0 };
  const event = { type: "historyImported" as const, games: [older, ...finished.history] };
  expect(updateData(finished, event).history.map(({ id }) => id)).toEqual(["g1", "test"]);
});

test("unreadable data is set aside, not overwritten", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const store = fakeStore({ "ten-grand": "not json" });
  expect(loadData(store)).toEqual(emptyData);
  expect(store.getItem("ten-grand.unreadable")).toBe("not json");
  log.mockRestore();
});

test("rejects data that breaks the rules", () => {
  const cheat = makeGame(["A", "B"], rollAgain("king"));
  expect(() => parseData(JSON.stringify({ ...emptyData, currentGame: cheat }))).toThrow();
  expect(() => parseData(JSON.stringify({ ...emptyData, history: [makeGame(["A", "B"])] }))).toThrow();
  expect(() => parseData("{}")).toThrow();
});

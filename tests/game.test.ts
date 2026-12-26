import { expect, test } from "vitest";
import { getGameState, turnsOfPlayer } from "../src/engine/game.ts";
import { bust, endTurn, hundreds, makeGame, rollAgain, score2000, score50, score8000 } from "./helpers.ts";

const two = ["P1", "P2"];
const three = ["P1", "P2", "P3"];

test("players take turns in order", () => {
  const state = getGameState(makeGame(three, score50, bust, bust, score50));
  expect(state.currentPlayerIndex).toBe(1);
  expect(state.scores).toEqual([100, 0, 0]);
  expect(turnsOfPlayer(state, 1)).toEqual([{ points: 0, isBust: true, rolls: [] }]);
});

test("exactly 10,000 starts redemption for everyone else", () => {
  // P2 gets there first, so P3 and then P1 each get one more turn.
  const actions = [bust, score8000, bust, bust, score2000];
  const redemption = getGameState(makeGame(three, ...actions));
  expect(redemption.isRedemption).toBe(true);
  expect(redemption.currentPlayerIndex).toBe(2);
  expect(getGameState(makeGame(three, ...actions, bust)).isOver).toBe(false);

  const finished = getGameState(makeGame(three, ...actions, bust, score50));
  expect(finished.isOver).toBe(true);
  expect(finished.isRedemption).toBe(false);
  expect(finished.winner).toBe("P2");
  expect(() => getGameState(makeGame(three, ...actions, bust, score50, bust))).toThrow();
});

test("passing 10,000 mid-turn doesn't start redemption", () => {
  const state = getGameState(makeGame(two, score8000, bust, rollAgain(...hundreds(4)), bust));
  expect(state.isRedemption).toBe(false);
  expect(state.scores[0]).toBe(8000);
});

test("a redemption player can overtake", () => {
  const game = makeGame(two, score8000, score8000, score2000, endTurn(...hundreds(4), "fifty"));
  expect(getGameState(game).winner).toBe("P2");
});

test("matching the high score isn't enough", () => {
  const game = makeGame(two, bust, score8000, score8000, score2000, score2000);
  expect(getGameState(game).winner).toBe("P2");
});

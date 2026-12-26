import type { Game, TurnAction } from "../src/engine/game.ts";
import type { DieFace } from "../src/engine/scoring.ts";

export const rollAgain = (...saving: DieFace[]): TurnAction => ({ type: "rollAgain", saving });
export const endTurn = (...saving: DieFace[]): TurnAction => ({ type: "endTurn", saving });
export const bust: TurnAction = { type: "bust" };

export const hundreds = (count: number) => Array<DieFace>(count).fill("hundred");
export const score8000 = endTurn(...hundreds(6));
export const score2000 = endTurn(...hundreds(4));
export const score50 = endTurn("fifty");

export const makeGame = (players: string[], ...actions: TurnAction[]): Game => ({
  id: "test",
  startedAt: 0,
  players,
  actions,
});

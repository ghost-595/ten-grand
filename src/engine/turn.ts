import { diceCount, fullHouseValue, isFullHouse, pointsForRoll, type DieFace } from "./scoring.ts";

export interface SavedDie {
  readonly face: DieFace;
  /** Which roll of the turn it was saved from, counting from 1. */
  readonly roll: number;
}

/** A player's turn in progress. */
export interface Turn {
  /** Points that survive a bust, because a roll scored after the rollout that earned them. */
  readonly lockedPoints: number;
  /** Points that a bust would lose. */
  readonly atRiskPoints: number;
  /** Dice set aside from the current set of six. Empty again after a rollout. */
  readonly savedDice: readonly SavedDie[];
  /** How many rolls have been scored so far this turn, including any before a rollout. */
  readonly scoredRolls: number;
  /** True when all six dice have scored and none have been saved from the next roll yet. */
  readonly isRollout: boolean;
}

export const newTurn: Turn = {
  lockedPoints: 0,
  atRiskPoints: 0,
  savedDice: [],
  scoredRolls: 0,
  isRollout: false,
};

export const totalPoints = (turn: Turn) => turn.lockedPoints + turn.atRiskPoints;
export const remainingDice = (turn: Turn) => diceCount - turn.savedDice.length;

/** The turn after saving dice from the latest roll, or `null` if those dice can't be saved. */
export function saveDice(turn: Turn, dice: readonly DieFace[]): Turn | null {
  if (dice.length === 0 || dice.length > remainingDice(turn)) return null;

  const roll = turn.scoredRolls + 1;
  const savedDice = [...turn.savedDice, ...dice.map((face) => ({ face, roll }))];
  const fullHouse = isFullHouse(savedDice.map(({ face }) => face));
  const rollPoints = pointsForRoll(dice);
  if (!fullHouse && rollPoints === null) return null;

  // Scoring on the first roll after a rollout locks in everything earned before it.
  const lockedPoints = turn.isRollout ? totalPoints(turn) : turn.lockedPoints;
  const carriedPoints = turn.isRollout ? 0 : turn.atRiskPoints;
  const isRollout = savedDice.length === diceCount;

  return {
    lockedPoints,
    // A full house replaces the points already counted for any 100 or 50 saved earlier.
    atRiskPoints: fullHouse ? fullHouseValue : carriedPoints + (rollPoints ?? 0),
    savedDice: isRollout ? [] : savedDice,
    scoredRolls: roll,
    isRollout,
  };
}

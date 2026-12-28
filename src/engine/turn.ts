import { diceCount, fullHouseValue, isFullHouse, pointsForRoll, type DieFace } from "./scoring.ts";

export interface SavedDie {
  readonly face: DieFace;
  /** Which roll of the turn it was saved from, counting from 1. */
  readonly roll: number;
}

/** A roll that dice were saved from. */
export interface ScoredRoll {
  readonly dice: readonly DieFace[];
  /** What the roll added to the turn. A full house adds less if a 100 or 50 already counted. */
  readonly points: number;
  readonly isFullHouse: boolean;
  readonly isRollout: boolean;
}

/** A player's turn in progress. */
export interface Turn {
  /** Points that survive a bust, because a roll scored after the rollout that earned them. */
  readonly lockedPoints: number;
  /** Points that a bust would lose. */
  readonly atRiskPoints: number;
  /** Dice set aside from the current set of six. Empty again after a rollout. */
  readonly savedDice: readonly SavedDie[];
  /** Every roll scored so far this turn, including any before a rollout. */
  readonly rolls: readonly ScoredRoll[];
  /** True when all six dice have scored and none have been saved from the next roll yet. */
  readonly isRollout: boolean;
}

export const newTurn: Turn = {
  lockedPoints: 0,
  atRiskPoints: 0,
  savedDice: [],
  rolls: [],
  isRollout: false,
};

export const totalPoints = (turn: Turn) => turn.lockedPoints + turn.atRiskPoints;
export const remainingDice = (turn: Turn) => diceCount - turn.savedDice.length;

/** The turn after saving dice from the latest roll, or `null` if those dice can't be saved. */
export function saveDice(turn: Turn, dice: readonly DieFace[]): Turn | null {
  if (dice.length === 0 || dice.length > remainingDice(turn)) return null;

  const roll = turn.rolls.length + 1;
  const savedDice = [...turn.savedDice, ...dice.map((face) => ({ face, roll }))];
  const fullHouse = isFullHouse(savedDice.map(({ face }) => face));
  const rollPoints = pointsForRoll(dice);
  if (!fullHouse && rollPoints === null) return null;

  // Scoring on the first roll after a rollout locks in everything earned before it.
  const lockedPoints = turn.isRollout ? totalPoints(turn) : turn.lockedPoints;
  const carriedPoints = turn.isRollout ? 0 : turn.atRiskPoints;
  // A full house replaces the points already counted for any 100 or 50 saved earlier.
  const atRiskPoints = fullHouse ? fullHouseValue : carriedPoints + (rollPoints ?? 0);
  const points = lockedPoints + atRiskPoints - totalPoints(turn);
  const isRollout = savedDice.length === diceCount;

  return {
    lockedPoints,
    atRiskPoints,
    savedDice: isRollout ? [] : savedDice,
    rolls: [...turn.rolls, { dice, points, isFullHouse: fullHouse, isRollout }],
    isRollout,
  };
}

/**
 * The turn to score if the player stops now, or `null` if they can't. They can stop without
 * saving more dice, for when they choose to roll again and then change their mind.
 */
export function stopTurn(turn: Turn, dice: readonly DieFace[]): Turn | null {
  return dice.length === 0 && totalPoints(turn) > 0 ? turn : saveDice(turn, dice);
}

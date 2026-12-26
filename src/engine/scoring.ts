/** The sides of a Ten Grand die, from most to least valuable three-of-a-kind. */
export const dieFaces = ["hundred", "ace", "king", "fifty", "queen", "jack"] as const;
export type DieFace = (typeof dieFaces)[number];

export const diceCount = 6;
export const fullHouseValue = 200;
export const winningScore = 10_000;

/** `single` is what a die is worth outside three or more of a kind. Zero means it can't score alone. */
const faceValues: Record<DieFace, { single: number; threeOfAKind: number }> = {
  hundred: { single: 100, threeOfAKind: 1000 },
  ace: { single: 0, threeOfAKind: 700 },
  king: { single: 0, threeOfAKind: 600 },
  fifty: { single: 50, threeOfAKind: 500 },
  queen: { single: 0, threeOfAKind: 400 },
  jack: { single: 0, threeOfAKind: 300 },
};

/** Three of a kind has a set value, and each extra matching die doubles it. */
function pointsForMatchingDice(face: DieFace, count: number): number {
  const { single, threeOfAKind } = faceValues[face];
  return count < 3 ? single * count : threeOfAKind * 2 ** (count - 3);
}

/**
 * Points for dice saved from a single roll, or `null` if any of them doesn't score.
 * Full houses are handled by `saveDice`, because they can span several rolls.
 */
export function pointsForRoll(dice: readonly DieFace[]): number | null {
  let total = 0;
  for (const face of new Set(dice)) {
    const points = pointsForMatchingDice(face, dice.filter((die) => die === face).length);
    if (points === 0) return null;
    total += points;
  }
  return total;
}

export function isFullHouse(dice: readonly DieFace[]): boolean {
  return dice.length === diceCount && new Set(dice).size === diceCount;
}

import type { CompletedTurn } from "../engine/game.ts";

export const formatPoints = (points: number) => points.toLocaleString();

/** "+500", "Bust", or "+500 (bust)" when locked points survived. */
export function describeTurn({ points, isBust }: CompletedTurn): string {
  if (isBust && points === 0) return "Bust";
  return `+${formatPoints(points)}${isBust ? " (bust)" : ""}`;
}

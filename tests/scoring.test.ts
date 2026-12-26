import { expect, test } from "vitest";
import { pointsForRoll, type DieFace } from "../src/engine/scoring.ts";

test.each<[DieFace, number[]]>([
  ["hundred", [100, 200, 1000, 2000, 4000, 8000]],
  ["ace", [0, 0, 700, 1400, 2800, 5600]],
  ["king", [0, 0, 600, 1200, 2400, 4800]],
  ["fifty", [50, 100, 500, 1000, 2000, 4000]],
  ["queen", [0, 0, 400, 800, 1600, 3200]],
  ["jack", [0, 0, 300, 600, 1200, 2400]],
])("score table for %s", (face, expected) => {
  const actual = expected.map((_, i) => pointsForRoll(Array<DieFace>(i + 1).fill(face)) ?? 0);
  expect(actual).toEqual(expected);
});

test("combinations in one roll add up", () => {
  expect(pointsForRoll(["king", "king", "king", "jack", "jack", "jack"])).toBe(900);
});

test("a non-scoring die invalidates the selection", () => {
  expect(pointsForRoll(["hundred", "king"])).toBeNull();
});

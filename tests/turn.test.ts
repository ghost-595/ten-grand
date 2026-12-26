import { describe, expect, test } from "vitest";
import { getGameState, type TurnAction } from "../src/engine/game.ts";
import { dieFaces, type DieFace } from "../src/engine/scoring.ts";
import { newTurn, remainingDice, saveDice, totalPoints } from "../src/engine/turn.ts";
import { bust, endTurn, makeGame, rollAgain } from "./helpers.ts";

const fiveAcesAndFifty: DieFace[] = ["ace", "ace", "ace", "ace", "ace", "fifty"];

/** Plays one turn and returns the points it finished with. */
const play = (...actions: TurnAction[]) =>
  getGameState(makeGame(["A", "B"], ...actions)).completedTurns[0]?.points;

describe("worked examples from the house rules", () => {
  test("example 1", () => {
    expect(play(rollAgain("hundred"), endTurn("jack", "jack", "jack", "hundred"))).toBe(500);
  });
  test("example 2", () => {
    expect(play(rollAgain("hundred", "hundred"), bust)).toBe(0);
  });
  test("example 3", () => {
    expect(
      play(
        rollAgain(...fiveAcesAndFifty),
        rollAgain("hundred", "hundred"),
        rollAgain("king", "king", "king", "fifty"),
        endTurn("hundred", "fifty", "fifty"),
      ),
    ).toBe(3900);
  });
  test("example 4", () => {
    expect(play(rollAgain(...fiveAcesAndFifty), bust)).toBe(0);
  });
  test("example 5", () => {
    expect(
      play(
        rollAgain(...fiveAcesAndFifty),
        rollAgain("hundred", "hundred"),
        rollAgain("king", "king", "king", "fifty"),
        rollAgain("hundred", "fifty", "fifty"),
        rollAgain("jack", "jack", "jack"),
        bust,
      ),
    ).toBe(3700);
  });
  test("example 6", () => {
    expect(
      play(
        rollAgain("hundred", "fifty"),
        rollAgain("ace", "queen", "king", "jack"),
        endTurn("hundred", "hundred", "fifty"),
      ),
    ).toBe(450);
  });
});

test("full house in one roll", () => {
  expect(play(endTurn(...dieFaces))).toBe(200);
});

test("full house keeps locked points", () => {
  expect(
    play(
      rollAgain(...fiveAcesAndFifty),
      rollAgain("hundred"),
      endTurn("ace", "king", "queen", "jack", "fifty"),
    ),
  ).toBe(3050);
});

test("matching dice from different rolls don't combine", () => {
  expect(play(rollAgain("hundred"), endTurn("hundred", "hundred"))).toBe(300);
});

test("rejects invalid saves", () => {
  expect(saveDice(newTurn, [])).toBeNull();
  expect(saveDice(newTurn, ["king", "king"])).toBeNull();
  const turn = saveDice(newTurn, ["king", "king", "king"])!;
  expect(saveDice(turn, ["king", "king"])).toBeNull();
  expect(saveDice(turn, ["fifty", "fifty", "fifty", "fifty"])).toBeNull();
  expect(totalPoints(turn)).toBe(600);
  expect(remainingDice(turn)).toBe(3);
});

test("remembers which roll each saved die came from", () => {
  const first = saveDice(newTurn, ["hundred"])!;
  const second = saveDice(first, ["fifty", "fifty"])!;
  expect(second.savedDice).toEqual([
    { face: "hundred", roll: 1 },
    { face: "fifty", roll: 2 },
    { face: "fifty", roll: 2 },
  ]);
});

test("roll numbers keep counting after a rollout", () => {
  const rollout = saveDice(newTurn, fiveAcesAndFifty)!;
  expect(rollout.savedDice).toEqual([]);
  expect(saveDice(rollout, ["hundred"])!.savedDice).toEqual([{ face: "hundred", roll: 2 }]);
});

describe("the record of a finished turn", () => {
  const record = (...actions: TurnAction[]) =>
    getGameState(makeGame(["A", "B"], ...actions)).completedTurns[0]!;

  test("lists the dice and points of each roll", () => {
    const { rolls, points } = record(
      rollAgain(...fiveAcesAndFifty),
      rollAgain("hundred", "hundred"),
      rollAgain("king", "king", "king", "fifty"),
      endTurn("hundred", "fifty", "fifty"),
    );
    expect(rolls.map((roll) => roll.points)).toEqual([2850, 200, 650, 200]);
    expect(rolls.map((roll) => roll.isRollout)).toEqual([true, false, true, false]);
    expect(rolls[1]!.dice).toEqual(["hundred", "hundred"]);
    expect(points).toBe(3900);
  });

  test("a full house only adds what earlier dice hadn't", () => {
    const { rolls } = record(rollAgain("hundred", "fifty"), endTurn("ace", "queen", "king", "jack"));
    expect(rolls.map((roll) => roll.points)).toEqual([150, 50]);
    expect(rolls[1]!.isFullHouse).toBe(true);
  });

  test("a bust keeps the rolls before it", () => {
    const { rolls, points } = record(rollAgain(...fiveAcesAndFifty), rollAgain("hundred"), rollAgain("fifty"), bust);
    expect(rolls.map((roll) => roll.points)).toEqual([2850, 100, 50]);
    expect(points).toBe(2850);
  });
});

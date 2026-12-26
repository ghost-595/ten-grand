import type { CompletedTurn } from "../engine/game.ts";
import type { ScoredRoll } from "../engine/turn.ts";
import { Die, faceNames } from "./dice.tsx";
import { describeTurn, formatPoints } from "./format.ts";

/** How a finished turn was scored, one line per roll. */
export function TurnDetails({ title, turn }: { title: string; turn: CompletedTurn }) {
  const lostPoints = turn.rolls.reduce((sum, { points }) => sum + points, 0) - turn.points;
  return (
    <section className="turn-details" aria-label={title}>
      <h3>
        {title} <span>{describeTurn(turn)}</span>
      </h3>
      <ol>
        {turn.rolls.map((roll, i) => (
          <li key={i}>
            <span className="roll-number">Roll {i + 1}</span>
            <span className="roll-dice" role="img" aria-label={roll.dice.map((face) => faceNames[face]).join(", ")}>
              {roll.dice.map((face, die) => (
                <Die key={die} face={face} />
              ))}
            </span>
            <span className="roll-points">+{formatPoints(roll.points)}</span>
            {describeRoll(roll) && <small>{describeRoll(roll)}</small>}
          </li>
        ))}
        {turn.isBust && (
          <li>
            <span className="roll-number">Roll {turn.rolls.length + 1}</span>
            <span>Bust</span>
            {lostPoints > 0 && <span className="roll-points">−{formatPoints(lostPoints)}</span>}
          </li>
        )}
      </ol>
    </section>
  );
}

function describeRoll({ isFullHouse, isRollout }: ScoredRoll): string | null {
  if (isFullHouse) return "Full house";
  return isRollout ? "Rollout" : null;
}

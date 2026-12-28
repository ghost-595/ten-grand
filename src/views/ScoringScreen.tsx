import { pointsForRoll, type DieFace } from "../engine/scoring.ts";
import { BackBar } from "./BackBar.tsx";
import { Die, faceNames } from "./dice.tsx";
import { formatPoints } from "./format.ts";

const faces: DieFace[] = ["ace", "king", "queen", "jack"];
const counts = [3, 4, 5, 6];

/** What three or more of each picture die are worth. */
export function ScoringScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="screen">
      <BackBar label="Ten Grand" title="Scoring" onBack={onBack} />
      <main className="content">
        <div className="panel">
          <table className="scoring-table">
            <thead>
              <tr>
                <th scope="col">Die</th>
                {counts.map((count) => (
                  <th key={count} scope="col">
                    {count} dice
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {faces.map((face) => (
                <tr key={face}>
                  <th scope="row" aria-label={faceNames[face]}>
                    <Die face={face} />
                  </th>
                  {counts.map((count) => (
                    <td key={count}>{formatPoints(pointsForRoll(Array<DieFace>(count).fill(face)) ?? 0)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">
          You need at least three matching dice from the same roll. Each extra one doubles the points.
        </p>
      </main>
    </div>
  );
}

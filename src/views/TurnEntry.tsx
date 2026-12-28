import { useState } from "react";
import type { GameState, TurnAction } from "../engine/game.ts";
import { diceCount, dieFaces, fullHouseValue, isFullHouse, type DieFace } from "../engine/scoring.ts";
import { remainingDice, saveDice, stopTurn, totalPoints, type SavedDie, type Turn } from "../engine/turn.ts";
import { Die, faceNames } from "./dice.tsx";
import { formatPoints } from "./format.ts";
import { Icon } from "./Icon.tsx";
import { useHold } from "./useHold.ts";

interface Props {
  player: string;
  state: GameState;
  onAction: (action: TurnAction) => void;
}

/** Records the current player's latest roll. */
export function TurnEntry({ player, state, onAction }: Props) {
  const turn = state.currentTurn;
  const [selection, setSelection] = useState<DieFace[]>([]);

  /** The turn if the selected dice are saved, or `null` if they can't be. */
  const preview = saveDice(turn, selection);
  const shown = preview ?? turn;
  const score = state.scores[state.currentPlayerIndex] ?? 0;
  const emptySlots = remainingDice(turn) - selection.length;

  /** Checks the latest selection, because another die may have been tapped during a hold. */
  const addDice = (dice: DieFace[]) =>
    setSelection((current) =>
      current.length + dice.length > remainingDice(turn) ? current : [...current, ...dice],
    );

  return (
    <>
      <main className="content turn-content">
        <section className="panel points">
          <h2>{player}’s turn</h2>
          <output aria-label="Points this turn">{formatPoints(totalPoints(shown))}</output>
          <p>
            <span>
              <Icon name="lock" /> {formatPoints(shown.lockedPoints)} locked
            </span>
            <span>
              <Icon name="warning" /> {formatPoints(shown.atRiskPoints)} at risk
            </span>
          </p>
          <p className="outlook">
            <span>{formatPoints(score + totalPoints(shown))} total if you end now</span>
            {state.isRedemption && <span>{formatPoints(state.highScore)} to beat</span>}
          </p>
        </section>

        <section className="panel">
          <Tray
            saved={turn.savedDice}
            selection={selection}
            onRemove={(index) => setSelection(selection.toSpliced(index, 1))}
          />
          <p className="hint" aria-live="polite">
            {hintText(turn, selection, preview)}
          </p>
          <div className="dice-pad">
            {dieFaces.map((face) => (
              <DieButton
                key={face}
                face={face}
                emptySlots={emptySlots}
                onAdd={addDice}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="actions turn-actions">
        <div className="button-row">
          <button
            className="secondary bust"
            disabled={selection.length > 0}
            onClick={() => onAction({ type: "bust" })}
          >
            Bust
          </button>
          <button
            className="secondary"
            disabled={!preview}
            onClick={() => onAction({ type: "rollAgain", saving: selection })}
          >
            Next roll
          </button>
        </div>
        <button
          className="primary"
          disabled={!stopTurn(turn, selection)}
          onClick={() => onAction({ type: "endTurn", saving: selection })}
        >
          End turn with {formatPoints(totalPoints(shown))}
        </button>
      </footer>
    </>
  );
}

interface DieButtonProps {
  face: DieFace;
  emptySlots: number;
  onAdd: (dice: DieFace[]) => void;
}

/** Adds one die when tapped, or three when held if there's room for them. */
function DieButton({ face, emptySlots, onAdd }: DieButtonProps) {
  const holdProps = useHold(
    () => onAdd([face]),
    () => onAdd(emptySlots >= 3 ? [face, face, face] : [face]),
  );
  return (
    <button aria-label={`Add ${faceNames[face]}`} disabled={emptySlots === 0} {...holdProps}>
      <Die face={face} />
    </button>
  );
}

interface TrayProps {
  saved: readonly SavedDie[];
  selection: DieFace[];
  onRemove: (index: number) => void;
}

/** Six slots: dice saved earlier (dimmed, with the roll they came from), then dice picked from this roll (tap to remove). */
function Tray({ saved, selection, onRemove }: TrayProps) {
  const emptySlots = diceCount - saved.length - selection.length;
  return (
    <div className="tray">
      {saved.map(({ face, roll }, i) => (
        <span
          key={`saved-${i}`}
          className="saved"
          role="img"
          aria-label={`Saved ${faceNames[face]} from roll ${roll}`}
        >
          <Die face={face} />
          <span className="badge">{roll}</span>
        </span>
      ))}
      {selection.map((face, i) => (
        <button key={`picked-${i}`} aria-label={`Remove ${faceNames[face]}`} onClick={() => onRemove(i)}>
          <Die face={face} />
          <span className="badge remove-badge">
            <Icon name="close" />
          </span>
        </button>
      ))}
      {Array.from({ length: emptySlots }, (_, i) => (
        <span key={`empty-${i}`} className="empty-slot" />
      ))}
    </div>
  );
}

function hintText(turn: Turn, selection: DieFace[], preview: Turn | null): string {
  if (selection.length === 0) {
    return turn.isRollout
      ? "Rollout! Score on this roll to lock in your points."
      : `Roll ${diceText(remainingDice(turn))}, then tap the ones to save.`;
  }
  if (!preview) return "Aces, K, Q and J only score as three or more of a kind, or in a full house.";
  if (isFullHouse([...turn.savedDice.map(({ face }) => face), ...selection])) {
    return `Full house! ${fullHouseValue} points for all six dice.`;
  }
  const gained = `+${formatPoints(totalPoints(preview) - totalPoints(turn))} from this roll`;
  return preview.isRollout ? `${gained}. That’s a rollout!` : gained;
}

const diceText = (count: number) => (count === 1 ? "1 die" : `${count} dice`);

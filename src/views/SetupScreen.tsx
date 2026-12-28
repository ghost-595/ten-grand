import { useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./Icon.tsx";
import { ScoringScreen } from "./ScoringScreen.tsx";
import { useReorder } from "./useReorder.ts";

const minimumPlayers = 2;

interface Entry {
  id: number;
  name: string;
}

interface Props {
  initialNames: string[];
  onStart: (players: string[]) => void;
  onShowHistory: () => void;
}

/** Collects player names in order of play. */
export function SetupScreen({ initialNames, onStart, onShowHistory }: Props) {
  const [entries, setEntries] = useState<Entry[]>(() =>
    Array.from({ length: Math.max(minimumPlayers, initialNames.length) }, (_, id) => ({
      id,
      name: initialNames[id] ?? "",
    })),
  );
  const nextId = useRef(entries.length);
  const [newestId, setNewestId] = useState<number | null>(null);
  const [isShowingScoring, setIsShowingScoring] = useState(false);

  const { draggedIndex, handleProps } = useReorder(entries.length, (from, to) =>
    setEntries((current) => {
      const others = current.toSpliced(from, 1);
      return others.toSpliced(to, 0, current[from]!);
    }),
  );

  const names = entries.map(({ name }) => name.trim()).filter((name) => name !== "");
  const hasDuplicates = new Set(names.map((name) => name.toLowerCase())).size < names.length;
  const canStart = names.length >= minimumPlayers && !hasDuplicates;

  const addPlayer = () => {
    const id = nextId.current++;
    setEntries([...entries, { id, name: "" }]);
    setNewestId(id);
  };

  /** Return moves to the next name, and starts the game from the last one. */
  const handleReturn = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const inputs = [...(event.currentTarget.closest("ul")?.querySelectorAll("input") ?? [])];
    const next = inputs[inputs.indexOf(event.currentTarget) + 1];
    if (next) next.focus();
    else if (canStart) onStart(names);
  };

  const showScoring = () => {
    setNewestId(null); // Otherwise the newest name would take focus again on the way back.
    setIsShowingScoring(true);
  };

  // Shown from here, not from App, so that names typed so far are kept.
  if (isShowingScoring) return <ScoringScreen onBack={() => setIsShowingScoring(false)} />;

  return (
    <div className="screen">
      <header className="bar">
        <span />
        <div className="button-group">
          <button className="icon-button" aria-label="Scoring" onClick={showScoring}>
            <Icon name="help" />
          </button>
          <button className="icon-button" aria-label="History" onClick={onShowHistory}>
            <Icon name="history" />
          </button>
        </div>
      </header>
      <main className="content">
        <h1>Ten Grand</h1>
        <h2 className="section-title" id="players-title">
          Players, in order of play
        </h2>
        <div className="list">
          <ul aria-labelledby="players-title">
            {entries.map(({ id, name }, index) => (
              <li key={id} className={index === draggedIndex ? "player-row dragged" : "player-row"}>
                <button
                  className="remove"
                  aria-label={`Remove ${name || `player ${index + 1}`}`}
                  onClick={() => setEntries(entries.filter((entry) => entry.id !== id))}
                >
                  <Icon name="minus" />
                </button>
                <input
                  value={name}
                  placeholder="Player name"
                  aria-label={`Player ${index + 1} name`}
                  autoCapitalize="words"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={30}
                  enterKeyHint={index === entries.length - 1 ? "go" : "next"}
                  autoFocus={id === newestId}
                  onKeyDown={handleReturn}
                  onChange={(event) =>
                    setEntries(entries.with(index, { id, name: event.target.value }))
                  }
                />
                <button
                  className="grip"
                  aria-label={`Reorder ${name || `player ${index + 1}`}`}
                  {...handleProps(index)}
                >
                  <Icon name="grip" />
                </button>
              </li>
            ))}
          </ul>
          <button className="add-player" onClick={addPlayer}>
            <Icon name="plus" /> Add player
          </button>
        </div>
        <p className="note">
          {hasDuplicates ? "Each player needs a different name." : "Drag the handles to change the order."}
        </p>
        <InstallHint />
      </main>
      <footer className="actions">
        <button className="primary" disabled={!canStart} onClick={() => onStart(names)}>
          Start game
        </button>
      </footer>
    </div>
  );
}

/** Installing first matters on iPhone, because the installed app doesn't share Safari's saved games. */
function InstallHint() {
  const isIPhone = /iPhone|iPod/.test(navigator.userAgent);
  const isInstalled = matchMedia("(display-mode: standalone)").matches;
  if (!isIPhone || isInstalled) return null;
  return (
    <p className="panel install-hint">
      <strong>Install this app:</strong> in Safari, open the menu next to the address, tap Share, then
      View More, then <strong>Add to Home Screen</strong>. Play from there, because scores
      entered here in Safari don’t carry over.
    </p>
  );
}

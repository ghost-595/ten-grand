import type { DieFace } from "../engine/scoring.ts";

export const faceNames: Record<DieFace, string> = {
  hundred: "100",
  ace: "Ace",
  king: "King",
  fifty: "50",
  queen: "Queen",
  jack: "Jack",
};

const faceSymbols: Record<DieFace, string> = {
  hundred: "100",
  ace: "A",
  king: "K",
  fifty: "50",
  queen: "Q",
  jack: "J",
};

/** Faces that aren't black. */
const faceColors: Partial<Record<DieFace, "red" | "green">> = { king: "red", queen: "green" };

export function Die({ face }: { face: DieFace }) {
  return (
    <span className={`die ${faceColors[face] ?? ""}`} aria-hidden="true">
      {faceSymbols[face]}
    </span>
  );
}

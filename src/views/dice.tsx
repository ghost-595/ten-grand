import type { ReactNode } from "react";
import type { DieFace } from "../engine/scoring.ts";

export const faceNames: Record<DieFace, string> = {
  hundred: "100",
  ace: "Ace",
  king: "King",
  fifty: "50",
  queen: "Queen",
  jack: "Jack",
};

const spade = (
  <svg viewBox="0 0 24 24">
    <path d="M12 1.5C13.5 5.6 21.5 9 21.5 14.3C21.5 17.2 19.3 19 17 19C15.2 19 13.8 18.1 13 16.7C13.2 19.6 14.2 21.4 16.2 22.5H7.8C9.8 21.4 10.8 19.6 11 16.7C10.2 18.1 8.8 19 7 19C4.7 19 2.5 17.2 2.5 14.3C2.5 9 10.5 5.6 12 1.5z" />
  </svg>
);

const faceSymbols: Record<DieFace, ReactNode> = {
  hundred: "100",
  ace: spade,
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

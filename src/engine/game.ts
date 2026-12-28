import { winningScore, type DieFace } from "./scoring.ts";
import { newTurn, saveDice, stopTurn, totalPoints, type ScoredRoll, type Turn } from "./turn.ts";

/** What the current player did after a roll. `endTurn` saves no dice if they stopped before rolling again. */
export type TurnAction =
  | { type: "rollAgain"; saving: DieFace[] }
  | { type: "endTurn"; saving: DieFace[] }
  | { type: "bust" };

/**
 * A game is its players, in order of play, plus the log of actions taken. Everything else is
 * derived by replaying the log, so undo is just a matter of dropping the last action.
 */
export interface Game {
  id: string;
  /** Milliseconds since 1970. */
  startedAt: number;
  players: string[];
  actions: TurnAction[];
}

export interface CompletedTurn {
  points: number;
  isBust: boolean;
  /** The rolls that scored. A bust is one more roll after these. */
  rolls: readonly ScoredRoll[];
}

/** Turns are strictly in player order, so turn `i` belongs to player `i % players.length`. */
interface Progress {
  completedTurns: CompletedTurn[];
  currentTurn: Turn;
  scores: number[];
  /** Index of the turn that first reached the winning score and started redemption. */
  redemptionTurnIndex: number | null;
}

export interface GameState extends Progress {
  currentPlayerIndex: number;
  highScore: number;
  isRedemption: boolean;
  isOver: boolean;
  winner: string | null;
}

/** Replays a game's actions. Throws if any of them breaks the rules. */
export function getGameState({ players, actions }: Game): GameState {
  if (players.length === 0) throw new Error("A game needs at least one player");

  const progress = actions.reduce(perform, {
    completedTurns: [],
    currentTurn: newTurn,
    scores: players.map(() => 0),
    redemptionTurnIndex: null,
  });
  const highScore = Math.max(...progress.scores);
  const over = isOver(progress);

  return {
    ...progress,
    currentPlayerIndex: progress.completedTurns.length % players.length,
    highScore,
    isRedemption: progress.redemptionTurnIndex !== null && !over,
    isOver: over,
    winner: over ? findWinner(players, progress, highScore) : null,
  };
}

export function turnsOfPlayer(state: GameState, playerIndex: number): CompletedTurn[] {
  return state.completedTurns.filter((_, i) => i % state.scores.length === playerIndex);
}

function perform(progress: Progress, action: TurnAction): Progress {
  if (isOver(progress)) throw new Error("The game is already over");
  if (action.type === "bust") {
    const { lockedPoints, rolls } = progress.currentTurn;
    return finishTurn(progress, { points: lockedPoints, isBust: true, rolls });
  }

  const saveOrStop = action.type === "endTurn" ? stopTurn : saveDice;
  const turn = saveOrStop(progress.currentTurn, action.saving);
  if (!turn) throw new Error(`Can't save these dice: ${action.saving.join(", ")}`);
  return action.type === "endTurn"
    ? finishTurn(progress, { points: totalPoints(turn), isBust: false, rolls: turn.rolls })
    : { ...progress, currentTurn: turn };
}

function finishTurn(progress: Progress, turn: CompletedTurn): Progress {
  const turnIndex = progress.completedTurns.length;
  const playerIndex = turnIndex % progress.scores.length;
  const score = (progress.scores[playerIndex] ?? 0) + turn.points;
  return {
    completedTurns: [...progress.completedTurns, turn],
    currentTurn: newTurn,
    scores: progress.scores.with(playerIndex, score),
    redemptionTurnIndex: progress.redemptionTurnIndex ?? (score >= winningScore ? turnIndex : null),
  };
}

/** Redemption gives every other player exactly one more turn. */
function isOver({ completedTurns, redemptionTurnIndex, scores }: Progress): boolean {
  return redemptionTurnIndex !== null && completedTurns.length === redemptionTurnIndex + scores.length;
}

/** The high score has to be beaten, not matched, so a tie goes to whoever got there first. */
function findWinner(players: string[], progress: Progress, highScore: number): string | null {
  const first = progress.redemptionTurnIndex ?? 0;
  const finishingOrder = players.map((_, i) => (first + i) % players.length);
  const winnerIndex = finishingOrder.find((i) => progress.scores[i] === highScore);
  return winnerIndex === undefined ? null : (players[winnerIndex] ?? null);
}

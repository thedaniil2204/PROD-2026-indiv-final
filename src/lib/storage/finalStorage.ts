import type { StoredRoundPlayer } from "@/lib/storage/gameStorage";

export type FinalParticipant = StoredRoundPlayer & {
  stake: number | null;
  answer: string | null;
  isCorrect: boolean | null;
  finalScore: number;
};

export type FinalStoredState = {
  phase: "stake_intro" | "stake_turn" | "answer_ready" | "answering" | "reveal" | "result";
  participants: FinalParticipant[];
  allPlayers: StoredRoundPlayer[];
  currentStakeIndex: number;
  currentAnswerIndex: number;
  activePlayerId: string | null;
  remainingSeconds: number | null;
  stakeInput: string;
  answerInput: string;
};

const STORAGE_KEY = "tvgame:v1:final";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveFinalState(state: FinalStoredState): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadFinalState(): FinalStoredState | null {
  if (!canUseStorage()) return null;
  return safeParse<FinalStoredState>(window.localStorage.getItem(STORAGE_KEY));
}

export function clearFinalState(): void {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(STORAGE_KEY);
}

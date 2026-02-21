import type { StartPlayer } from "@/features/start/model/playerSetup";

const STORAGE_PREFIX = "tvgame:v1";
const START_DRAFT_KEY = `${STORAGE_PREFIX}:start:draft`;

function canUseStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

function isValidStartPlayer(value: unknown): value is StartPlayer {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.name !== "string") return false;
  if (typeof candidate.key !== "string") return false;
  if (
    candidate.characterIndex !== undefined &&
    (typeof candidate.characterIndex !== "number" || !Number.isFinite(candidate.characterIndex))
  ) {
    return false;
  }
  return true;
}

export function loadStartDraftPlayers(): StartPlayer[] | null {
  if (!canUseStorage()) return null;
  const raw = window.localStorage.getItem(START_DRAFT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    const players = parsed.filter(isValidStartPlayer);
    return players.length > 0 ? players : null;
  } catch {
    return null;
  }
}

export function saveStartDraftPlayers(players: StartPlayer[]): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(START_DRAFT_KEY, JSON.stringify(players));
}

export function clearStartDraftPlayers(): void {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(START_DRAFT_KEY);
}

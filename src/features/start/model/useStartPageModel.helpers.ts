import { loadFinalState } from "@/lib/storage/finalStorage";
import { loadPlayers, loadRoundState } from "@/lib/storage/gameStorage";
import { loadStartDraftPlayers } from "@/lib/storage/startDraftStorage";
import {
  INITIAL_PLAYERS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  type StartPlayer,
} from "@/features/start/model/playerSetup";

export function getInitialStartPlayers(): StartPlayer[] {
  const savedPlayers = loadStartDraftPlayers();
  if (!savedPlayers || savedPlayers.length < MIN_PLAYERS || savedPlayers.length > MAX_PLAYERS) {
    return [...INITIAL_PLAYERS];
  }
  return savedPlayers;
}

export function getResumeRoute(): "/final/" | "/round/2/" | "/round/1/" | null {
  const storedPlayers = loadPlayers();
  if (!storedPlayers || storedPlayers.length === 0) return null;
  if (loadFinalState()) return "/final/";
  if (loadRoundState("2")) return "/round/2/";
  if (loadRoundState("1")) return "/round/1/";
  return null;
}

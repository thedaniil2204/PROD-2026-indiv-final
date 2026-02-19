import type { StoredRoundPlayer } from "@/lib/storage/gameStorage";
import type { FinalParticipant } from "@/lib/storage/finalStorage";

export const FINAL_TIMER_SECONDS = 60;

export function toFinalParticipants(players: StoredRoundPlayer[]): FinalParticipant[] {
  return players
    .filter((player) => player.score > 0)
    .map((player) => ({
      ...player,
      stake: null,
      answer: null,
      isCorrect: null,
      finalScore: player.score,
    }));
}

export function parseStakeInput(value: string, maxStake: number): number | null {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  if (!Number.isInteger(parsed)) return null;
  if (parsed < 1 || parsed > maxStake) return null;
  return parsed;
}

export function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase();
}

export function applyFinalAnswer(
  participant: FinalParticipant,
  answerValue: string,
  correctAnswer: string
): FinalParticipant {
  const stake = participant.stake ?? 0;
  const isCorrect = normalizeAnswer(answerValue) === normalizeAnswer(correctAnswer);
  const delta = isCorrect ? stake : -stake;
  return {
    ...participant,
    answer: answerValue.trim(),
    isCorrect,
    finalScore: participant.score + delta,
  };
}

export function mergeFinalScores(
  allPlayers: StoredRoundPlayer[],
  participants: FinalParticipant[]
): StoredRoundPlayer[] {
  const scoreById = new Map(participants.map((participant) => [participant.id, participant.finalScore]));
  return allPlayers.map((player) => ({ ...player, score: scoreById.get(player.id) ?? player.score }));
}

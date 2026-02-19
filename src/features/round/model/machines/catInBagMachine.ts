import { normalizeAnswer } from "@/features/round/model/roundStateMachine";
import type { RoundPlayer } from "@/features/round/model/types";

export function reduceCatTargetSelection(phase: string, playerId: string): {
  catTargetPlayerId: string;
  nextPhase: "cat_choose_stake";
} | null {
  if (phase !== "cat_choose_target") return null;
  return { catTargetPlayerId: playerId, nextPhase: "cat_choose_stake" };
}

export function reduceCatStakeSelection(
  phase: string,
  catTargetPlayerId: string | null,
  stake: number
): { catStake: number; activeResponderId: string; nextPhase: "cat_answering" } | null {
  if (phase !== "cat_choose_stake" || !catTargetPlayerId) return null;
  return { catStake: stake, activeResponderId: catTargetPlayerId, nextPhase: "cat_answering" };
}

type CatAnswerContext = {
  questionPhase: string;
  catStake: number | null;
  catTargetPlayerId: string | null;
  activeResponderId: string | null;
  playerId: string;
  answerValue: string;
  expectedAnswer: string;
  players: RoundPlayer[];
};

export function reduceCatAnswer(context: CatAnswerContext): {
  isCorrect: boolean;
  players: RoundPlayer[];
  chooserPlayerId: string;
} | null {
  if (context.questionPhase !== "cat_answering") return null;
  if (!context.catStake || !context.catTargetPlayerId) return null;
  if (!context.activeResponderId || context.playerId !== context.activeResponderId) return null;

  const isCorrect = normalizeAnswer(context.answerValue) === normalizeAnswer(context.expectedAnswer);
  const delta = isCorrect ? context.catStake : -context.catStake;
  const players = context.players.map((player) =>
    player.id === context.playerId ? { ...player, score: player.score + delta } : player
  );
  return { isCorrect, players, chooserPlayerId: context.catTargetPlayerId };
}

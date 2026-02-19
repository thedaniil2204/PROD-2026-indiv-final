import {
  QUESTION_TIME_SECONDS,
  canPlayerAnswer,
  getScoreDelta,
} from "@/features/round/model/roundStateMachine";
import type { RoundPlayer } from "@/features/round/model/types";
import type { RoundQuestion } from "@/types/game";

type RegularAnswerContext = {
  questionPhase: string;
  activeResponderId: string | null;
  playerId: string;
  answerValue: string;
  currentQuestion: RoundQuestion;
  players: RoundPlayer[];
  failedResponderIds: string[];
  chooserPlayerId: string | null;
  defaultChooserPlayerId: string | null;
};

type RegularAnswerResult =
  | { type: "ignore" }
  | { type: "correct"; players: RoundPlayer[]; chooserPlayerId: string }
  | { type: "incorrect_retry"; players: RoundPlayer[]; failedResponderIds: string[]; remainingSeconds: number }
  | { type: "incorrect_close"; players: RoundPlayer[]; chooserPlayerId: string | null };

export function reduceRegularAnswer(context: RegularAnswerContext): RegularAnswerResult {
  if (context.questionPhase !== "answering") return { type: "ignore" };
  if (!context.activeResponderId || context.playerId !== context.activeResponderId) return { type: "ignore" };
  if (!canPlayerAnswer(context.playerId, context.failedResponderIds)) return { type: "ignore" };

  const delta = getScoreDelta(context.currentQuestion, context.answerValue);
  const players = context.players.map((player) =>
    player.id === context.playerId ? { ...player, score: player.score + delta } : player
  );
  const isCorrect = delta > 0;
  if (isCorrect) return { type: "correct", players, chooserPlayerId: context.playerId };

  const nextFailedResponderIds = context.failedResponderIds.includes(context.playerId)
    ? context.failedResponderIds
    : [...context.failedResponderIds, context.playerId];
  const hasPlayersWithAttempts = players.some((player) => canPlayerAnswer(player.id, nextFailedResponderIds));
  if (!hasPlayersWithAttempts) {
    return {
      type: "incorrect_close",
      players,
      chooserPlayerId: context.chooserPlayerId ?? context.defaultChooserPlayerId,
    };
  }
  return {
    type: "incorrect_retry",
    players,
    failedResponderIds: nextFailedResponderIds,
    remainingSeconds: QUESTION_TIME_SECONDS,
  };
}

import { normalizeAnswer } from "@/features/round/model/roundStateMachine";
import { reduceAuctionAnswer } from "@/features/round/model/machines/auctionMachine";
import { reduceCatAnswer } from "@/features/round/model/machines/catInBagMachine";
import { reduceRegularAnswer } from "@/features/round/model/machines/regularQuestionMachine";
import type { UseRoundInteractionHandlersParams } from "@/features/round/model/roundInteraction.types";
import type { RoundQuestion } from "@/types/game";

type CloseCurrentQuestion = (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
type ResolveAnswerWithDelay = (options: { isCorrect: boolean; onAfterDelay: () => void }) => void;

export function applyCatAnswer(
  params: UseRoundInteractionHandlersParams,
  value: string,
  playerId: string,
  expectedAnswer: string,
  closeCurrentQuestion: CloseCurrentQuestion,
  resolveAnswerWithDelay: ResolveAnswerWithDelay
): boolean {
  const result = reduceCatAnswer({
    questionPhase: params.questionPhase,
    catStake: params.catStake,
    catTargetPlayerId: params.catTargetPlayerId,
    activeResponderId: params.activeResponderId,
    playerId,
    answerValue: value,
    expectedAnswer,
    players: params.players,
  });
  if (!result || !params.currentQuestion) return false;
  params.setPlayers(result.players);
  resolveAnswerWithDelay({
    isCorrect: result.isCorrect,
    onAfterDelay: () => closeCurrentQuestion(params.currentQuestion!, result.chooserPlayerId),
  });
  return true;
}

export function applyAuctionAnswer(
  params: UseRoundInteractionHandlersParams,
  value: string,
  playerId: string,
  expectedAnswer: string,
  closeCurrentQuestion: CloseCurrentQuestion,
  resolveAnswerWithDelay: ResolveAnswerWithDelay
): boolean {
  const result = reduceAuctionAnswer({
    questionPhase: params.questionPhase,
    auctionCurrentBid: params.auctionCurrentBid,
    auctionResponderId: params.auctionResponderId,
    activeResponderId: params.activeResponderId,
    playerId,
    answerValue: value,
    expectedAnswer,
    players: params.players,
  });
  if (!result || !params.currentQuestion) return false;
  params.setPlayers(result.players);
  resolveAnswerWithDelay({
    isCorrect: result.isCorrect,
    onAfterDelay: () => closeCurrentQuestion(params.currentQuestion!, result.chooserPlayerId),
  });
  return true;
}

export function applyRegularAnswer(
  params: UseRoundInteractionHandlersParams,
  value: string,
  playerId: string,
  closeCurrentQuestion: CloseCurrentQuestion,
  resolveAnswerWithDelay: ResolveAnswerWithDelay
): boolean {
  if (!params.currentQuestion) return false;
  const result = reduceRegularAnswer({
    questionPhase: params.questionPhase,
    activeResponderId: params.activeResponderId,
    playerId,
    answerValue: value,
    currentQuestion: params.currentQuestion,
    players: params.players,
    failedResponderIds: params.failedResponderIds,
    chooserPlayerId: params.chooserPlayerId,
    defaultChooserPlayerId: params.defaultChooserPlayerId,
  });
  if (result.type === "ignore") return false;
  resolveAnswerWithDelay({
    isCorrect: normalizeAnswer(value) === normalizeAnswer(params.currentQuestion.answer),
    onAfterDelay: () => {
      if (result.type === "correct") {
        params.setPlayers(result.players);
        closeCurrentQuestion(params.currentQuestion!, result.chooserPlayerId);
        return;
      }
      if (result.type === "incorrect_close") {
        params.setPlayers(result.players);
        closeCurrentQuestion(params.currentQuestion!, result.chooserPlayerId);
        return;
      }
      params.setPlayers(result.players);
      params.setQuestionPhase("waiting_buzz");
      params.setActiveResponderId(null);
      params.setFailedResponderIds(result.failedResponderIds);
      params.setRemainingSeconds(result.remainingSeconds);
      params.setAnswerFeedback(null);
    },
  });
  return true;
}

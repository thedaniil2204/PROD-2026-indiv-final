import { isAnswerCorrect } from "@/lib/game/answerCheck";
import { reduceAuctionAnswer } from "@/features/round/model/machines/auctionMachine";
import { reduceCatAnswer } from "@/features/round/model/machines/catInBagMachine";
import { reduceRegularAnswer } from "@/features/round/model/machines/regularQuestionMachine";
import type { UseRoundInteractionHandlersParams } from "@/features/round/model/roundInteraction.types";
import type { RoundQuestion } from "@/types/game";

type CloseCurrentQuestion = (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
type ResolveAnswerWithDelay = (options: { isCorrect: boolean; onAfterDelay: () => void }) => void;

/** Совпадает с RoundQuestion.answer и specialState.specialAnswer (один или несколько вариантов ответа). */
export type ExpectedAnswerType = RoundQuestion["answer"];

export function applyCatAnswer(
  params: UseRoundInteractionHandlersParams,
  value: string,
  playerId: string,
  expectedAnswer: ExpectedAnswerType,
  closeCurrentQuestion: CloseCurrentQuestion,
  resolveAnswerWithDelay: ResolveAnswerWithDelay
): boolean {
  const { modelState, actions } = params;
  const result = reduceCatAnswer({
    questionPhase: modelState.runtimeState.questionPhase,
    catStake: modelState.specialState.catStake,
    catTargetPlayerId: modelState.specialState.catTargetPlayerId,
    activeResponderId: modelState.runtimeState.activeResponderId,
    playerId,
    answerValue: value,
    expectedAnswer,
    players: modelState.players,
  });
  if (!result || !modelState.currentQuestion) return false;
  actions.setPlayers(result.players);
  resolveAnswerWithDelay({
    isCorrect: result.isCorrect,
    onAfterDelay: () => closeCurrentQuestion(modelState.currentQuestion!, result.chooserPlayerId),
  });
  return true;
}

export function applyAuctionAnswer(
  params: UseRoundInteractionHandlersParams,
  value: string,
  playerId: string,
  expectedAnswer: ExpectedAnswerType,
  closeCurrentQuestion: CloseCurrentQuestion,
  resolveAnswerWithDelay: ResolveAnswerWithDelay
): boolean {
  const { modelState, actions } = params;
  const result = reduceAuctionAnswer({
    questionPhase: modelState.runtimeState.questionPhase,
    auctionCurrentBid: modelState.specialState.auctionCurrentBid,
    auctionResponderId: modelState.specialState.auctionResponderId,
    activeResponderId: modelState.runtimeState.activeResponderId,
    playerId,
    answerValue: value,
    expectedAnswer,
    players: modelState.players,
  });
  if (!result || !modelState.currentQuestion) return false;
  actions.setPlayers(result.players);
  resolveAnswerWithDelay({
    isCorrect: result.isCorrect,
    onAfterDelay: () => closeCurrentQuestion(modelState.currentQuestion!, result.chooserPlayerId),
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
  const { modelState, actions } = params;
  if (!modelState.currentQuestion) return false;
  const result = reduceRegularAnswer({
    questionPhase: modelState.runtimeState.questionPhase,
    activeResponderId: modelState.runtimeState.activeResponderId,
    playerId,
    answerValue: value,
    currentQuestion: modelState.currentQuestion,
    players: modelState.players,
    failedResponderIds: modelState.runtimeState.failedResponderIds,
    chooserPlayerId: modelState.runtimeState.chooserPlayerId,
    defaultChooserPlayerId: params.defaultChooserPlayerId,
  });
  if (result.type === "ignore") return false;
  resolveAnswerWithDelay({
    isCorrect: isAnswerCorrect(value, modelState.currentQuestion.answer),
    onAfterDelay: () => {
      if (result.type === "correct") {
        actions.setPlayers(result.players);
        closeCurrentQuestion(modelState.currentQuestion!, result.chooserPlayerId);
        return;
      }
      if (result.type === "incorrect_close") {
        actions.setPlayers(result.players);
        closeCurrentQuestion(modelState.currentQuestion!, result.chooserPlayerId);
        return;
      }
      actions.setPlayers(result.players);
      actions.patchRuntimeState({
        questionPhase: "waiting_buzz",
        activeResponderId: null,
        failedResponderIds: result.failedResponderIds,
        remainingSeconds: result.remainingSeconds,
      });
      actions.setAnswerFeedback(null);
    },
  });
  return true;
}

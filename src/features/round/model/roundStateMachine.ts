import type { QuestionPhase, RoundQuestion } from "@/types/game";

export type QuestionRuntimeState = {
  questionPhase: QuestionPhase;
  activeResponderId: string | null;
  failedResponderIds: string[];
  remainingSeconds: number | null;
  chooserPlayerId: string | null;
};

export const QUESTION_TIME_SECONDS = 30;

export const INITIAL_QUESTION_RUNTIME_STATE: QuestionRuntimeState = {
  questionPhase: "idle",
  activeResponderId: null,
  failedResponderIds: [],
  remainingSeconds: null,
  chooserPlayerId: null,
};

export function openQuestionState(chooserPlayerId: string | null): QuestionRuntimeState {
  return {
    questionPhase: "waiting_buzz",
    activeResponderId: null,
    failedResponderIds: [],
    remainingSeconds: QUESTION_TIME_SECONDS,
    chooserPlayerId,
  };
}

export function closeQuestionState(chooserPlayerId: string | null): QuestionRuntimeState {
  return {
    questionPhase: "idle",
    activeResponderId: null,
    failedResponderIds: [],
    remainingSeconds: null,
    chooserPlayerId,
  };
}

export function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase();
}

export function getScoreDelta(question: RoundQuestion, answerValue: string): number {
  const isCorrect = normalizeAnswer(answerValue) === normalizeAnswer(question.answer);
  return isCorrect ? question.points : -question.points;
}

export function canPlayerAnswer(playerId: string, failedResponderIds: string[]): boolean {
  return Boolean(playerId) && !failedResponderIds.includes(playerId);
}

export function moveToAnsweringState(
  prevState: QuestionRuntimeState,
  playerId: string
): QuestionRuntimeState {
  return {
    ...prevState,
    questionPhase: "answering",
    activeResponderId: playerId,
  };
}

export function moveToWaitingBuzzState(
  prevState: QuestionRuntimeState,
  failedResponderIds: string[]
): QuestionRuntimeState {
  return {
    ...prevState,
    questionPhase: "waiting_buzz",
    activeResponderId: null,
    failedResponderIds,
    remainingSeconds: QUESTION_TIME_SECONDS,
  };
}

export function moveToResolvedState(
  prevState: QuestionRuntimeState,
  chooserPlayerId: string | null
): QuestionRuntimeState {
  return {
    ...prevState,
    questionPhase: "resolved",
    chooserPlayerId,
  };
}


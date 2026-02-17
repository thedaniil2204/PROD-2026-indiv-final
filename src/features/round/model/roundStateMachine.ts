import type { QuestionPhase, RoundQuestion } from "@/types/game";

export type QuestionRuntimeState = {
  questionPhase: QuestionPhase;
  activeResponderId: string | null;
  failedResponderIds: string[];
  remainingSeconds: number | null;
  chooserPlayerId: string | null;
};

export const INITIAL_QUESTION_RUNTIME_STATE: QuestionRuntimeState = {
  questionPhase: "idle",
  activeResponderId: null,
  failedResponderIds: [],
  remainingSeconds: null,
  chooserPlayerId: null,
};

export function openQuestionState(): QuestionRuntimeState {
  return {
    questionPhase: "waiting_buzz",
    activeResponderId: null,
    failedResponderIds: [],
    remainingSeconds: null,
    chooserPlayerId: null,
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


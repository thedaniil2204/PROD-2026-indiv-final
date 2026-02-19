import type { MutableRefObject, SetStateAction } from "react";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import type { QuestionPhase, RoundQuestion } from "@/types/game";
import type { RoundPlayer, View } from "@/features/round/model/types";

export type UseRoundRuntimeEffectsParams = {
  isHydrated: boolean;
  players: RoundPlayer[];
  view: View;
  currentQuestion: RoundQuestion | null;
  questionPhase: QuestionPhase;
  remainingSeconds: number | null;
  chooserPlayerId: string | null;
  defaultChooserPlayerId: string | null;
  auctionTurnPlayerId: string | null;
  auctionResponderId: string | null;
  failedResponderIds: string[];
  runtimeState: QuestionRuntimeState;
  closeDelayRef: MutableRefObject<number | null>;
  setQuestionPhase: (value: SetStateAction<QuestionPhase>) => void;
  setActiveResponderId: (value: SetStateAction<string | null>) => void;
  setRemainingSeconds: (value: SetStateAction<number | null>) => void;
  closeCurrentQuestion: (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
};

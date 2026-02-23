import type { MutableRefObject } from "react";
import type { RoundQuestion } from "@/types/game";
import type { RoundModelState } from "@/features/round/model/state/roundModelStore";
import type { RoundModelActions } from "@/features/round/model/state/roundModelActions";

export type UseRoundRuntimeEffectsParams = {
  modelState: RoundModelState;
  defaultChooserPlayerId: string | null;
  actions: Pick<
    RoundModelActions,
    "patchRuntimeState" | "setQuestionPhase" | "setActiveResponderId" | "setRemainingSeconds"
  >;
  closeDelayRef: MutableRefObject<number | null>;
  closeCurrentQuestion: (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
};

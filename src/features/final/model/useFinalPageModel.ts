"use client";

import { useCallback, useMemo, useReducer } from "react";
import { useRouter } from "next/navigation";
import { getPrimaryAnswer } from "@/lib/game/answerCheck";
import { finalQuestionData } from "@/lib/game/data/final";
import { clearGameState, loadPlayers, savePlayers, type StoredRoundPlayer } from "@/lib/storage/gameStorage";
import { clearFinalState, loadFinalState } from "@/lib/storage/finalStorage";
import { clearStartDraftPlayers } from "@/lib/storage/startDraftStorage";
import { FINAL_TIMER_SECONDS, mergeFinalScores } from "@/features/final/model/finalModelHelpers";
import useFinalPersistence from "@/features/final/model/useFinalPersistence";
import useFinalRuntimeEffects from "@/features/final/model/useFinalRuntimeEffects";
import {
  createFinalModelActions,
  createInitialFinalState,
  finalModelReducer,
} from "@/features/final/model/state/finalModelStore";

type FinalPhase = "stake_intro" | "stake_turn" | "answer_ready" | "answering" | "reveal" | "result";

export default function useFinalPageModel() {
  const router = useRouter();
  const [modelState, dispatch] = useReducer(finalModelReducer, null, () => {
    const stored = loadFinalState();
    const players = (loadPlayers() ?? []) as StoredRoundPlayer[];
    return createInitialFinalState(stored, players);
  });
  const actions = useMemo(() => createFinalModelActions(dispatch), []);
  const isHydrated = true;

  useFinalPersistence({ isHydrated, state: modelState });

  useFinalRuntimeEffects({
    modelState,
    onTick: actions.tickAnswerTimer,
    onTimeout: actions.submitCurrentAnswer,
  });

  const currentStakePlayer = modelState.participants[modelState.currentStakeIndex] ?? null;
  const currentAnswerPlayer = modelState.participants[modelState.currentAnswerIndex] ?? null;
  const winner = useMemo(
    () => [...modelState.participants].sort((a, b) => b.finalScore - a.finalScore)[0] ?? null,
    [modelState.participants]
  );
  const openResult = useCallback(() => {
    savePlayers(mergeFinalScores(modelState.allPlayers, modelState.participants));
    actions.openResult();
  }, [modelState.allPlayers, modelState.participants, actions]);

  return {
    isHydrated,
    phase: modelState.phase,
    participants: modelState.participants,
    allPlayers: modelState.allPlayers,
    currentStakePlayer,
    currentAnswerPlayer,
    questionTopic: finalQuestionData.topic,
    questionText: finalQuestionData.question,
    correctAnswer: getPrimaryAnswer(finalQuestionData.answer),
    remainingSeconds: modelState.remainingSeconds ?? FINAL_TIMER_SECONDS,
    stakeInput: modelState.stakeInput,
    answerInput: modelState.answerInput,
    winner,
    hasFinalists: modelState.participants.length > 0,
    setStakeInput: actions.setStakeInput,
    setAnswerInput: actions.setAnswerInput,
    startStakeStage: actions.startStakeStage,
    confirmStake: actions.confirmStake,
    startAnswerTurn: actions.startAnswerTurn,
    submitCurrentAnswer: actions.submitCurrentAnswer,
    openResult,
    restartGame: () => {
      clearFinalState();
      clearGameState();
      clearStartDraftPlayers();
      router.push("/?skipResume=1");
    },
    devSetPhase: (phase: FinalPhase) => actions.setPhase(phase),
    devSetParticipantScore: (playerId: string, score: number) => {
      if (!Number.isFinite(score)) return;
      actions.devSetParticipantScore(playerId, score);
    },
  };
}

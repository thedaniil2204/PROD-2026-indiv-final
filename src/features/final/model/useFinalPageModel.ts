"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { finalQuestionData } from "@/lib/game/data/final";
import { clearGameState, loadPlayers, savePlayers, type StoredRoundPlayer } from "@/lib/storage/gameStorage";
import { clearFinalState, loadFinalState, type FinalParticipant } from "@/lib/storage/finalStorage";
import { FINAL_TIMER_SECONDS, applyFinalAnswer, mergeFinalScores, parseStakeInput, toFinalParticipants } from "@/features/final/model/finalModelHelpers";
import useFinalPersistence from "@/features/final/model/useFinalPersistence";
import useFinalRuntimeEffects from "@/features/final/model/useFinalRuntimeEffects";

type FinalPhase = "stake_intro" | "stake_turn" | "answer_ready" | "answering" | "reveal" | "result";

const EMPTY_STATE = {
  phase: "stake_intro" as FinalPhase,
  participants: [] as FinalParticipant[],
  allPlayers: [] as StoredRoundPlayer[],
  currentStakeIndex: 0,
  currentAnswerIndex: 0,
  activePlayerId: null as string | null,
  remainingSeconds: null as number | null,
  stakeInput: "",
  answerInput: "",
};

export default function useFinalPageModel() {
  const router = useRouter();
  const [state, setState] = useState(() => {
    const stored = loadFinalState();
    if (stored) return stored;
    const players = loadPlayers() ?? [];
    return { ...EMPTY_STATE, participants: toFinalParticipants(players), allPlayers: players };
  });
  const isHydrated = true;

  useFinalPersistence({ isHydrated, state });

  const submitCurrentAnswer = useCallback(() => {
    setState((prev) => {
      const current = prev.participants[prev.currentAnswerIndex];
      if (!current) return prev;
      const nextParticipants = prev.participants.map((participant, index) =>
        index === prev.currentAnswerIndex ? applyFinalAnswer(participant, prev.answerInput, finalQuestionData.answer) : participant
      );
      const nextIndex = prev.currentAnswerIndex + 1;
      return {
        ...prev,
        participants: nextParticipants,
        answerInput: "",
        remainingSeconds: null,
        currentAnswerIndex: nextIndex,
        activePlayerId: null,
        phase: nextIndex >= nextParticipants.length ? "reveal" : "answer_ready",
      };
    });
  }, []);

  useFinalRuntimeEffects({
    phase: state.phase,
    remainingSeconds: state.remainingSeconds,
    onTick: () => setState((prev) => ({ ...prev, remainingSeconds: Math.max((prev.remainingSeconds ?? 1) - 1, 0) })),
    onTimeout: submitCurrentAnswer,
  });

  const currentStakePlayer = state.participants[state.currentStakeIndex] ?? null;
  const currentAnswerPlayer = state.participants[state.currentAnswerIndex] ?? null;
  const winner = useMemo(
    () => [...state.participants].sort((a, b) => b.finalScore - a.finalScore)[0] ?? null,
    [state.participants]
  );

  return {
    isHydrated,
    phase: state.phase,
    participants: state.participants,
    allPlayers: state.allPlayers,
    currentStakePlayer,
    currentAnswerPlayer,
    questionTopic: finalQuestionData.topic,
    questionText: finalQuestionData.question,
    correctAnswer: finalQuestionData.answer,
    remainingSeconds: state.remainingSeconds ?? FINAL_TIMER_SECONDS,
    stakeInput: state.stakeInput,
    answerInput: state.answerInput,
    winner,
    hasFinalists: state.participants.length > 0,
    setStakeInput: (value: string) => setState((prev) => ({ ...prev, stakeInput: value })),
    setAnswerInput: (value: string) => setState((prev) => ({ ...prev, answerInput: value })),
    startStakeStage: () => setState((prev) => ({ ...prev, phase: "stake_turn", currentStakeIndex: 0 })),
    confirmStake: () => setState((prev) => {
      const current = prev.participants[prev.currentStakeIndex];
      if (!current) return prev;
      const stake = parseStakeInput(prev.stakeInput, current.score);
      if (stake === null) return prev;
      const nextParticipants = prev.participants.map((participant, index) =>
        index === prev.currentStakeIndex ? { ...participant, stake } : participant
      );
      const nextIndex = prev.currentStakeIndex + 1;
      return {
        ...prev,
        participants: nextParticipants,
        stakeInput: "",
        currentStakeIndex: nextIndex,
        phase: nextIndex >= nextParticipants.length ? "answer_ready" : "stake_turn",
      };
    }),
    startAnswerTurn: () => setState((prev) => ({
      ...prev,
      phase: "answering",
      activePlayerId: prev.participants[prev.currentAnswerIndex]?.id ?? null,
      remainingSeconds: FINAL_TIMER_SECONDS,
    })),
    submitCurrentAnswer,
    openResult: () => setState((prev) => {
      const mergedPlayers = mergeFinalScores(prev.allPlayers, prev.participants);
      savePlayers(mergedPlayers);
      return { ...prev, allPlayers: mergedPlayers, phase: "result" };
    }),
    restartGame: () => {
      clearFinalState();
      clearGameState();
      router.push("/");
    },
    devSetPhase: (phase: FinalPhase) => setState((prev) => ({ ...prev, phase })),
    devSetParticipantScore: (playerId: string, score: number) => {
      if (!Number.isFinite(score)) return;
      const normalized = Math.trunc(score);
      setState((prev) => {
        const participants = prev.participants.map((participant) =>
          participant.id === playerId
            ? { ...participant, score: normalized, finalScore: normalized }
            : participant
        );
        const allPlayers = prev.allPlayers.map((player) =>
          player.id === playerId ? { ...player, score: normalized } : player
        );
        return { ...prev, participants, allPlayers };
      });
    },
  };
}

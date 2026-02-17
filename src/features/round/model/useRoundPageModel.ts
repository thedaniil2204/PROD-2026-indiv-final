"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { round1Data } from "@/lib/game/data/round1";
import {
  findQuestionByCell,
  generateRoundLayout,
  getCellKey,
  isRoundDataValid,
} from "@/lib/game/generateRoundLayout";
import { loadPlayers, loadRoundState, savePlayers } from "@/lib/storage/gameStorage";
import { findQuestionById } from "@/features/round/model/roundSelectors";
import {
  closeQuestionState,
  getScoreDelta,
  INITIAL_QUESTION_RUNTIME_STATE,
  openQuestionState,
} from "@/features/round/model/roundStateMachine";
import type { View } from "@/features/round/model/types";
import { INITIAL_PLAYERS } from "@/features/round/model/types";
import useRoundPersistence from "@/features/round/model/useRoundPersistence";
import type { RoundQuestion } from "@/types/game";
import type { RoundPlayer } from "./types";

export default function useRoundPageModel(roundId: string) {
  const round = useMemo(() => generateRoundLayout(round1Data), []);
  const isRoundValid = useMemo(() => isRoundDataValid(round), [round]);
  const storedRoundState = useMemo(() => loadRoundState(roundId), [roundId]);
  const initialCurrentQuestion = findQuestionById(round.topics, storedRoundState?.currentQuestionId ?? null);
  const initialView: View =
    storedRoundState?.view === "question" && initialCurrentQuestion ? "question" : "board";

  const [view, setView] = useState<View>(initialView);
  const [currentQuestion, setCurrentQuestion] = useState<RoundQuestion | null>(initialCurrentQuestion);
  const [answeredCellKeys, setAnsweredCellKeys] = useState<string[]>(storedRoundState?.answeredCellKeys ?? []);
  const [questionPhase, setQuestionPhase] = useState(storedRoundState?.questionPhase ?? "idle");
  const [activeResponderId, setActiveResponderId] = useState<string | null>(
    storedRoundState?.activeResponderId ?? null
  );
  const [failedResponderIds, setFailedResponderIds] = useState<string[]>(
    storedRoundState?.failedResponderIds ?? []
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(
    storedRoundState?.remainingSeconds ?? null
  );
  const [chooserPlayerId, setChooserPlayerId] = useState<string | null>(
    storedRoundState?.chooserPlayerId ?? null
  );
  const [players, setPlayers] = useState<RoundPlayer[]>(() => {
    const loadedPlayers = loadPlayers();
    return loadedPlayers && loadedPlayers.length > 0 ? loadedPlayers : INITIAL_PLAYERS;
  });

  const runtimeState = useMemo(
    () => ({
      questionPhase,
      activeResponderId,
      failedResponderIds,
      remainingSeconds,
      chooserPlayerId,
    }),
    [questionPhase, activeResponderId, failedResponderIds, remainingSeconds, chooserPlayerId]
  );

  const handleCellClick = useCallback(
    (topicId: number, points: number) => {
      if (answeredCellKeys.includes(getCellKey(topicId, points))) return;
      const question = findQuestionByCell(round.topics, topicId, points);
      if (!question) return;
      setCurrentQuestion(question);
      const openedState = openQuestionState();
      setQuestionPhase(openedState.questionPhase);
      setActiveResponderId(openedState.activeResponderId);
      setFailedResponderIds(openedState.failedResponderIds);
      setRemainingSeconds(openedState.remainingSeconds);
      setView("question");
    },
    [round.topics, answeredCellKeys]
  );

  const handleBackToBoard = useCallback(() => {
    setCurrentQuestion(null);
    const closedState = closeQuestionState(chooserPlayerId);
    setQuestionPhase(closedState.questionPhase);
    setActiveResponderId(closedState.activeResponderId);
    setFailedResponderIds(closedState.failedResponderIds);
    setRemainingSeconds(closedState.remainingSeconds);
    setView("board");
  }, [chooserPlayerId]);

  const closeCurrentQuestion = useCallback(
    (question: RoundQuestion, nextChooserPlayerId: string | null) => {
      const cellKey = getCellKey(question.topicId, question.points);
      setAnsweredCellKeys((prev) => (prev.includes(cellKey) ? prev : [...prev, cellKey]));
      setChooserPlayerId(nextChooserPlayerId);
      setCurrentQuestion(null);
      const closedState = closeQuestionState(nextChooserPlayerId);
      setQuestionPhase(closedState.questionPhase);
      setActiveResponderId(closedState.activeResponderId);
      setFailedResponderIds(closedState.failedResponderIds);
      setRemainingSeconds(closedState.remainingSeconds);
      setView("board");
    },
    []
  );

  const handleSubmitAnswer = useCallback(
    (value: string, playerId: string) => {
      if (!currentQuestion) return;
      const delta = getScoreDelta(currentQuestion, value);
      const isCorrect = delta > 0;
      setActiveResponderId(playerId);
      if (!isCorrect) {
        setFailedResponderIds((prev) => (prev.includes(playerId) ? prev : [...prev, playerId]));
      }
      setPlayers((prev) =>
        prev.map((player) => (player.id === playerId ? { ...player, score: player.score + delta } : player))
      );
      closeCurrentQuestion(currentQuestion, isCorrect ? playerId : chooserPlayerId);
    },
    [currentQuestion, closeCurrentQuestion, chooserPlayerId]
  );

  useEffect(() => {
    savePlayers(players);
  }, [players]);

  useRoundPersistence({
    roundId,
    view,
    currentQuestionId: currentQuestion?.id ?? null,
    answeredCellKeys,
    runtimeState: runtimeState ?? INITIAL_QUESTION_RUNTIME_STATE,
  });

  return {
    round,
    isRoundValid,
    view,
    currentQuestion,
    players,
    answeredCellKeys,
    handleCellClick,
    handleBackToBoard,
    handleSubmitAnswer,
  };
}


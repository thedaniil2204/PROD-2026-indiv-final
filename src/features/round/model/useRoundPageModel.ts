"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  canPlayerAnswer,
  closeQuestionState,
  getScoreDelta,
  INITIAL_QUESTION_RUNTIME_STATE,
  moveToAnsweringState,
  moveToResolvedState,
  moveToWaitingBuzzState,
  openQuestionState,
  QUESTION_TIME_SECONDS,
} from "@/features/round/model/roundStateMachine";
import type { View } from "@/features/round/model/types";
import { INITIAL_PLAYERS } from "@/features/round/model/types";
import useRoundPersistence from "@/features/round/model/useRoundPersistence";
import type { RoundQuestion } from "@/types/game";
import type { RoundPlayer } from "./types";

function matchesPlayerKey(playerKey: string | undefined, event: KeyboardEvent): boolean {
  if (!playerKey) return false;
  if (playerKey === " ") return event.code === "Space" || event.key === " ";
  return event.key.toLowerCase() === playerKey.toLowerCase();
}

export default function useRoundPageModel(roundId: string) {
  const closeDelayRef = useRef<number | null>(null);
  const round = useMemo(() => generateRoundLayout(round1Data), []);
  const isRoundValid = useMemo(() => isRoundDataValid(round), [round]);
  const storedRoundState = useMemo(() => loadRoundState(roundId), [roundId]);
  const initialPlayers = useMemo<RoundPlayer[]>(() => {
    const loadedPlayers = loadPlayers();
    return loadedPlayers && loadedPlayers.length > 0 ? loadedPlayers : INITIAL_PLAYERS;
  }, []);
  const defaultChooserPlayerId = initialPlayers[0]?.id ?? null;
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
    storedRoundState?.remainingSeconds ??
      (storedRoundState?.questionPhase === "waiting_buzz" ? QUESTION_TIME_SECONDS : null)
  );
  const [chooserPlayerId, setChooserPlayerId] = useState<string | null>(
    storedRoundState?.chooserPlayerId ?? defaultChooserPlayerId
  );
  const [answerFeedback, setAnswerFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [players, setPlayers] = useState<RoundPlayer[]>(initialPlayers);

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
      if (closeDelayRef.current) {
        window.clearTimeout(closeDelayRef.current);
        closeDelayRef.current = null;
      }
      if (answeredCellKeys.includes(getCellKey(topicId, points))) return;
      const question = findQuestionByCell(round.topics, topicId, points);
      if (!question) return;
      const activeChooserPlayerId = chooserPlayerId ?? defaultChooserPlayerId;
      setCurrentQuestion(question);
      const openedState = openQuestionState(activeChooserPlayerId);
      setQuestionPhase(openedState.questionPhase);
      setActiveResponderId(openedState.activeResponderId);
      setFailedResponderIds(openedState.failedResponderIds);
      setRemainingSeconds(openedState.remainingSeconds);
      setChooserPlayerId(openedState.chooserPlayerId);
      setAnswerFeedback(null);
      setView("question");
    },
    [round.topics, answeredCellKeys, chooserPlayerId, defaultChooserPlayerId]
  );

  const handleBackToBoard = useCallback(() => {
    if (closeDelayRef.current) {
      window.clearTimeout(closeDelayRef.current);
      closeDelayRef.current = null;
    }
    setCurrentQuestion(null);
    const closedState = closeQuestionState(chooserPlayerId);
    setQuestionPhase(closedState.questionPhase);
    setActiveResponderId(closedState.activeResponderId);
    setFailedResponderIds(closedState.failedResponderIds);
    setRemainingSeconds(closedState.remainingSeconds);
    setAnswerFeedback(null);
    setView("board");
  }, [chooserPlayerId]);

  const closeCurrentQuestion = useCallback(
    (question: RoundQuestion, nextChooserPlayerId: string | null) => {
      const cellKey = getCellKey(question.topicId, question.points);
      setAnsweredCellKeys((prev) => (prev.includes(cellKey) ? prev : [...prev, cellKey]));
      const resolvedState = moveToResolvedState(runtimeState, nextChooserPlayerId);
      setQuestionPhase(resolvedState.questionPhase);
      setActiveResponderId(resolvedState.activeResponderId);
      setFailedResponderIds(resolvedState.failedResponderIds);
      setRemainingSeconds(resolvedState.remainingSeconds);
      setChooserPlayerId(resolvedState.chooserPlayerId);
      setAnswerFeedback(null);
      setCurrentQuestion(null);
      const closedState = closeQuestionState(nextChooserPlayerId);
      setQuestionPhase(closedState.questionPhase);
      setActiveResponderId(closedState.activeResponderId);
      setFailedResponderIds(closedState.failedResponderIds);
      setRemainingSeconds(closedState.remainingSeconds);
      setView("board");
    },
    [runtimeState]
  );

  const handleSubmitAnswer = useCallback(
    (value: string, playerId: string) => {
      if (!currentQuestion) return;
      if (questionPhase !== "answering") return;
      if (!activeResponderId || playerId !== activeResponderId) return;
      if (!canPlayerAnswer(playerId, failedResponderIds)) return;
      const answeringState = moveToAnsweringState(runtimeState, playerId);
      setQuestionPhase(answeringState.questionPhase);
      const delta = getScoreDelta(currentQuestion, value);
      const isCorrect = delta > 0;
      setActiveResponderId(answeringState.activeResponderId);
      setPlayers((prev) =>
        prev.map((player) => (player.id === playerId ? { ...player, score: player.score + delta } : player))
      );
      if (!isCorrect) {
        setFailedResponderIds((prev) => (prev.includes(playerId) ? prev : [...prev, playerId]));
      }

      setQuestionPhase("resolved");
      setRemainingSeconds(null);
      setAnswerFeedback(isCorrect ? "correct" : "incorrect");

      if (closeDelayRef.current) {
        window.clearTimeout(closeDelayRef.current);
      }
      const nextFailedResponderIds = failedResponderIds.includes(playerId)
        ? failedResponderIds
        : [...failedResponderIds, playerId];

      closeDelayRef.current = window.setTimeout(() => {
        closeDelayRef.current = null;
        if (isCorrect) {
          closeCurrentQuestion(currentQuestion, playerId);
          return;
        }

        const hasPlayersWithAttempts = players.some((player) =>
          canPlayerAnswer(player.id, nextFailedResponderIds)
        );
        if (!hasPlayersWithAttempts) {
          closeCurrentQuestion(currentQuestion, chooserPlayerId ?? defaultChooserPlayerId);
          return;
        }

        const waitingState = moveToWaitingBuzzState(runtimeState, nextFailedResponderIds);
        setQuestionPhase(waitingState.questionPhase);
        setActiveResponderId(waitingState.activeResponderId);
        setFailedResponderIds(waitingState.failedResponderIds);
        setRemainingSeconds(waitingState.remainingSeconds);
        setAnswerFeedback(null);
      }, 1400);
    },
    [
      currentQuestion,
      failedResponderIds,
      closeCurrentQuestion,
      chooserPlayerId,
      defaultChooserPlayerId,
      players,
      runtimeState,
      questionPhase,
      activeResponderId,
    ]
  );

  useEffect(() => {
    savePlayers(players);
  }, [players]);

  useEffect(() => {
    if (view !== "question") return;
    if (!currentQuestion) return;
    if (questionPhase !== "waiting_buzz") return;
    if (remainingSeconds === null) return;
    if (remainingSeconds <= 0) {
      const timeoutId = window.setTimeout(() => {
        closeCurrentQuestion(currentQuestion, chooserPlayerId ?? defaultChooserPlayerId);
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }

    const timer = window.setTimeout(() => {
      setRemainingSeconds((prev) => (prev === null ? null : Math.max(prev - 1, 0)));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [
    view,
    currentQuestion,
    questionPhase,
    remainingSeconds,
    closeCurrentQuestion,
    chooserPlayerId,
    defaultChooserPlayerId,
  ]);

  useEffect(() => {
    if (view !== "question") return;
    if (questionPhase !== "waiting_buzz") return;

    const onKeyDown = (event: KeyboardEvent) => {
      const responder = players.find(
        (player) =>
          matchesPlayerKey(player.key, event) &&
          canPlayerAnswer(player.id, failedResponderIds)
      );
      if (!responder) return;
      event.preventDefault();
      const answeringState = moveToAnsweringState(runtimeState, responder.id);
      setQuestionPhase(answeringState.questionPhase);
      setActiveResponderId(answeringState.activeResponderId);
      setRemainingSeconds(null);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view, questionPhase, players, failedResponderIds, runtimeState]);

  useEffect(() => {
    return () => {
      if (closeDelayRef.current) {
        window.clearTimeout(closeDelayRef.current);
      }
    };
  }, []);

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
    questionPhase,
    activeResponderId,
    failedResponderIds,
    chooserPlayerId,
    remainingSeconds,
    answerFeedback,
  };
}


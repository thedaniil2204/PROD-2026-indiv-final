"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { round1AuctionData, round1CatInBagData, round1Data } from "@/lib/game/data/round1";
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
  normalizeAnswer,
  openQuestionState,
  QUESTION_TIME_SECONDS,
} from "@/features/round/model/roundStateMachine";
import type { View } from "@/features/round/model/types";
import { INITIAL_PLAYERS } from "@/features/round/model/types";
import useRoundPersistence from "@/features/round/model/useRoundPersistence";
import type { QuestionPhase, RoundQuestion, RoundTopic, SpecialQuestionBankItem } from "@/types/game";
import type { RoundPlayer } from "./types";

function matchesPlayerKey(playerKey: string | undefined, event: KeyboardEvent): boolean {
  if (!playerKey) return false;
  if (playerKey === " ") return event.code === "Space" || event.key === " ";
  return event.key.toLowerCase() === playerKey.toLowerCase();
}

function pickRandomSpecialItem(pool: SpecialQuestionBankItem[]): SpecialQuestionBankItem | null {
  if (pool.length === 0) return null;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

function pickRandomCatItem(
  pool: SpecialQuestionBankItem[],
  roundTopicLabels: string[]
): SpecialQuestionBankItem | null {
  const forbidden = new Set(roundTopicLabels.map((label) => label.trim().toLowerCase()));
  const filtered = pool.filter((item) => !forbidden.has(item.label.trim().toLowerCase()));
  return pickRandomSpecialItem(filtered.length > 0 ? filtered : pool);
}

function applySpecialQuestionTypes(
  topics: RoundTopic[],
  catInBagQuestionIds: number[],
  auctionQuestionIds: number[]
): RoundTopic[] {
  const catSet = new Set(catInBagQuestionIds);
  const auctionSet = new Set(auctionQuestionIds);
  return topics.map((topic) => ({
    ...topic,
    questions: topic.questions.map((question) => ({
      ...question,
      type: catSet.has(question.id) ? "cat_in_bag" : auctionSet.has(question.id) ? "auction" : "regular",
    })),
  }));
}

function collectSpecialQuestionIds(topics: RoundTopic[]): { catInBagQuestionIds: number[]; auctionQuestionIds: number[] } {
  const catInBagQuestionIds: number[] = [];
  const auctionQuestionIds: number[] = [];
  topics.forEach((topic) => {
    topic.questions.forEach((question) => {
      if (question.type === "cat_in_bag") {
        catInBagQuestionIds.push(question.id);
      } else if (question.type === "auction") {
        auctionQuestionIds.push(question.id);
      }
    });
  });
  return { catInBagQuestionIds, auctionQuestionIds };
}

export default function useRoundPageModel(roundId: string) {
  const closeDelayRef = useRef<number | null>(null);
  const baseRound = useMemo(() => generateRoundLayout(round1Data), []);
  const [topics, setTopics] = useState<RoundTopic[]>(baseRound.topics);
  const round = useMemo(() => ({ ...baseRound, topics }), [baseRound, topics]);
  const isRoundValid = useMemo(() => isRoundDataValid(round), [round]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [view, setView] = useState<View>("board");
  const [currentQuestion, setCurrentQuestion] = useState<RoundQuestion | null>(null);
  const [answeredCellKeys, setAnsweredCellKeys] = useState<string[]>([]);
  const [questionPhase, setQuestionPhase] = useState<QuestionPhase>("idle");
  const [activeResponderId, setActiveResponderId] = useState<string | null>(null);
  const [failedResponderIds, setFailedResponderIds] = useState<string[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [chooserPlayerId, setChooserPlayerId] = useState<string | null>(INITIAL_PLAYERS[0]?.id ?? null);
  const [answerFeedback, setAnswerFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [specialLabel, setSpecialLabel] = useState<string | null>(null);
  const [specialQuestion, setSpecialQuestion] = useState<string | null>(null);
  const [specialAnswer, setSpecialAnswer] = useState<string | null>(null);
  const [catTargetPlayerId, setCatTargetPlayerId] = useState<string | null>(null);
  const [catStake, setCatStake] = useState<number | null>(null);
  const [auctionCurrentBid, setAuctionCurrentBid] = useState<number | null>(null);
  const [auctionResponderId, setAuctionResponderId] = useState<string | null>(null);
  const [auctionTurnPlayerId, setAuctionTurnPlayerId] = useState<string | null>(null);
  const [auctionPassedPlayerIds, setAuctionPassedPlayerIds] = useState<string[]>([]);
  const [catInBagQuestionIds, setCatInBagQuestionIds] = useState<number[]>([]);
  const [auctionQuestionIds, setAuctionQuestionIds] = useState<number[]>([]);
  const [players, setPlayers] = useState<RoundPlayer[]>(INITIAL_PLAYERS);
  const defaultChooserPlayerId = players[0]?.id ?? INITIAL_PLAYERS[0]?.id ?? null;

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

  const specialState = useMemo(
    () => ({
      specialLabel,
      specialQuestion,
      specialAnswer,
      catTargetPlayerId,
      catStake,
      auctionCurrentBid,
      auctionResponderId,
      auctionTurnPlayerId,
      auctionPassedPlayerIds,
      catInBagQuestionIds,
      auctionQuestionIds,
    }),
    [
      specialLabel,
      specialQuestion,
      specialAnswer,
      catTargetPlayerId,
      catStake,
      auctionCurrentBid,
      auctionResponderId,
      auctionTurnPlayerId,
      auctionPassedPlayerIds,
      catInBagQuestionIds,
      auctionQuestionIds,
    ]
  );

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const loadedPlayers = loadPlayers();
      const nextPlayers =
        loadedPlayers && loadedPlayers.length > 0 ? (loadedPlayers as RoundPlayer[]) : INITIAL_PLAYERS;
      setPlayers(nextPlayers);

      const restoredState = loadRoundState(roundId);
      const hasStoredSpecialIds =
        Boolean(restoredState?.catInBagQuestionIds?.length) || Boolean(restoredState?.auctionQuestionIds?.length);
      let activeTopics = baseRound.topics;
      if (hasStoredSpecialIds && restoredState) {
        const restoredTopics = applySpecialQuestionTypes(
          baseRound.topics,
          restoredState.catInBagQuestionIds,
          restoredState.auctionQuestionIds
        );
        setTopics(restoredTopics);
        activeTopics = restoredTopics;
        setCatInBagQuestionIds(restoredState.catInBagQuestionIds);
        setAuctionQuestionIds(restoredState.auctionQuestionIds);
      } else {
        const randomizedRound = generateRoundLayout(round1Data, { catInBagCount: 2, auctionCount: 2 });
        const randomizedIds = collectSpecialQuestionIds(randomizedRound.topics);
        const nextCatIds = [...randomizedIds.catInBagQuestionIds];
        const nextAuctionIds = [...randomizedIds.auctionQuestionIds];
        if (restoredState?.currentQuestionId !== null) {
          if (restoredState?.questionPhase.startsWith("cat_")) {
            if (!nextCatIds.includes(restoredState.currentQuestionId)) {
              nextCatIds.push(restoredState.currentQuestionId);
            }
          } else if (restoredState?.questionPhase.startsWith("auction_")) {
            if (!nextAuctionIds.includes(restoredState.currentQuestionId)) {
              nextAuctionIds.push(restoredState.currentQuestionId);
            }
          }
        }
        const nextTopics = applySpecialQuestionTypes(baseRound.topics, nextCatIds, nextAuctionIds);
        setTopics(nextTopics);
        activeTopics = nextTopics;
        setCatInBagQuestionIds(nextCatIds);
        setAuctionQuestionIds(nextAuctionIds);
      }

      if (!restoredState) {
        setChooserPlayerId(nextPlayers[0]?.id ?? null);
        setIsHydrated(true);
        return;
      }

      const restoredQuestion = findQuestionById(activeTopics, restoredState.currentQuestionId);
      setView(restoredState.view === "question" && restoredQuestion ? "question" : "board");
      setCurrentQuestion(restoredQuestion);
      setAnsweredCellKeys(restoredState.answeredCellKeys);
      setQuestionPhase(restoredState.questionPhase);
      setActiveResponderId(restoredState.activeResponderId);
      setFailedResponderIds(restoredState.failedResponderIds);
      setRemainingSeconds(
        restoredState.remainingSeconds ??
          (restoredState.questionPhase === "waiting_buzz" ? QUESTION_TIME_SECONDS : null)
      );
      setChooserPlayerId(restoredState.chooserPlayerId ?? nextPlayers[0]?.id ?? null);
      setSpecialLabel(restoredState.specialLabel);
      setSpecialQuestion(restoredState.specialQuestion);
      setSpecialAnswer(restoredState.specialAnswer);
      setCatTargetPlayerId(restoredState.catTargetPlayerId);
      setCatStake(restoredState.catStake);
      setAuctionCurrentBid(restoredState.auctionCurrentBid);
      setAuctionResponderId(restoredState.auctionResponderId);
      setAuctionTurnPlayerId(restoredState.auctionTurnPlayerId);
      setAuctionPassedPlayerIds(restoredState.auctionPassedPlayerIds);
      setIsHydrated(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, [roundId, baseRound.topics]);

  const resetSpecialState = useCallback(() => {
    setSpecialLabel(null);
    setSpecialQuestion(null);
    setSpecialAnswer(null);
    setCatTargetPlayerId(null);
    setCatStake(null);
    setAuctionCurrentBid(null);
    setAuctionResponderId(null);
    setAuctionTurnPlayerId(null);
    setAuctionPassedPlayerIds([]);
  }, []);

  const getNextAuctionTurn = useCallback(
    (currentPlayerId: string | null, passedIds: string[]) => {
      const activeIds = players
        .filter((player) => !passedIds.includes(player.id))
        .map((player) => player.id);
      if (activeIds.length === 0) return null;
      if (!currentPlayerId) return activeIds[0];
      const currentIndex = activeIds.indexOf(currentPlayerId);
      if (currentIndex === -1) return activeIds[0];
      return activeIds[(currentIndex + 1) % activeIds.length];
    },
    [players]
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
      resetSpecialState();

      if (question.type === "cat_in_bag") {
        const catItem = pickRandomCatItem(
          round1CatInBagData,
          round.topics.map((topic) => topic.label)
        );
        setSpecialLabel(catItem?.label ?? "Кот в мешке");
        setSpecialQuestion(catItem?.question ?? question.question);
        setSpecialAnswer(catItem?.answer ?? question.answer);
        setQuestionPhase("cat_choose_target");
        setActiveResponderId(null);
        setFailedResponderIds([]);
        setRemainingSeconds(null);
        setChooserPlayerId(activeChooserPlayerId);
      } else if (question.type === "auction") {
        const auctionItem = pickRandomSpecialItem(round1AuctionData);
        setSpecialLabel(auctionItem?.label ?? "Аукцион");
        setSpecialQuestion(auctionItem?.question ?? question.question);
        setSpecialAnswer(auctionItem?.answer ?? question.answer);
        const initialBid = question.points;
        const initialPassed = players
          .filter((player) => player.score < initialBid)
          .map((player) => player.id);
        const nextTurnPlayerId = getNextAuctionTurn(activeChooserPlayerId, initialPassed);
        setAuctionCurrentBid(initialBid);
        setAuctionPassedPlayerIds(initialPassed);
        setAuctionResponderId(null);
        setAuctionTurnPlayerId(nextTurnPlayerId);
        setQuestionPhase("auction_bidding");
        setActiveResponderId(null);
        setFailedResponderIds([]);
        setRemainingSeconds(null);
        setChooserPlayerId(activeChooserPlayerId);
      } else {
        const openedState = openQuestionState(activeChooserPlayerId);
        setQuestionPhase(openedState.questionPhase);
        setActiveResponderId(openedState.activeResponderId);
        setFailedResponderIds(openedState.failedResponderIds);
        setRemainingSeconds(openedState.remainingSeconds);
        setChooserPlayerId(openedState.chooserPlayerId);
      }
      setAnswerFeedback(null);
      setView("question");
    },
    [
      round.topics,
      answeredCellKeys,
      chooserPlayerId,
      defaultChooserPlayerId,
      players,
      resetSpecialState,
      getNextAuctionTurn,
    ]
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
    resetSpecialState();
    setView("board");
  }, [chooserPlayerId, resetSpecialState]);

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
      resetSpecialState();
      setCurrentQuestion(null);
      const closedState = closeQuestionState(nextChooserPlayerId);
      setQuestionPhase(closedState.questionPhase);
      setActiveResponderId(closedState.activeResponderId);
      setFailedResponderIds(closedState.failedResponderIds);
      setRemainingSeconds(closedState.remainingSeconds);
      setView("board");
    },
    [runtimeState, resetSpecialState]
  );

  const resolveAnswerWithDelay = useCallback(
    (params: { isCorrect: boolean; onAfterDelay: () => void }) => {
      setQuestionPhase("resolved");
      setRemainingSeconds(null);
      setAnswerFeedback(params.isCorrect ? "correct" : "incorrect");
      if (closeDelayRef.current) {
        window.clearTimeout(closeDelayRef.current);
      }
      closeDelayRef.current = window.setTimeout(() => {
        closeDelayRef.current = null;
        params.onAfterDelay();
      }, 1400);
    },
    []
  );

  const handleSelectCatTarget = useCallback((playerId: string) => {
    if (questionPhase !== "cat_choose_target") return;
    setCatTargetPlayerId(playerId);
    setQuestionPhase("cat_choose_stake");
  }, [questionPhase]);

  const handleSelectCatStake = useCallback((stake: number) => {
    if (questionPhase !== "cat_choose_stake") return;
    if (!catTargetPlayerId) return;
    setCatStake(stake);
    setActiveResponderId(catTargetPlayerId);
    setQuestionPhase("cat_answering");
  }, [questionPhase, catTargetPlayerId]);

  const handleAuctionPlaceBid = useCallback((bid: number) => {
    if (!currentQuestion) return;
    if (questionPhase !== "auction_bidding") return;
    if (!auctionTurnPlayerId) return;
    const bidder = players.find((player) => player.id === auctionTurnPlayerId);
    if (!bidder) return;
    if (auctionPassedPlayerIds.includes(bidder.id)) return;
    const minimumBid = auctionResponderId ? (auctionCurrentBid ?? currentQuestion.points) + 1 : currentQuestion.points;
    if (!Number.isFinite(bid) || bid < minimumBid || bid > bidder.score) return;

    const leader = players.find((player) => player.id === auctionResponderId);
    const isLeaderAllIn = Boolean(leader && auctionCurrentBid !== null && auctionCurrentBid === leader.score);
    if (isLeaderAllIn && bid !== bidder.score) return;

    setAuctionCurrentBid(bid);
    setAuctionResponderId(bidder.id);
    const nextTurn = getNextAuctionTurn(bidder.id, auctionPassedPlayerIds);
    if (!nextTurn || nextTurn === bidder.id) {
      setQuestionPhase("auction_answering");
      setActiveResponderId(bidder.id);
      return;
    }
    setAuctionTurnPlayerId(nextTurn);
  }, [
    currentQuestion,
    questionPhase,
    auctionTurnPlayerId,
    players,
    auctionPassedPlayerIds,
    auctionResponderId,
    auctionCurrentBid,
    getNextAuctionTurn,
  ]);

  const handleAuctionPass = useCallback(() => {
    if (!currentQuestion) return;
    if (questionPhase !== "auction_bidding") return;
    if (!auctionTurnPlayerId) return;
    if (auctionPassedPlayerIds.includes(auctionTurnPlayerId)) return;

    const nextPassed = [...auctionPassedPlayerIds, auctionTurnPlayerId];
    setAuctionPassedPlayerIds(nextPassed);

    const remainingActiveIds = players
      .map((player) => player.id)
      .filter((id) => !nextPassed.includes(id));

    if (auctionResponderId && remainingActiveIds.length <= 1 && remainingActiveIds.includes(auctionResponderId)) {
      setQuestionPhase("auction_answering");
      setActiveResponderId(auctionResponderId);
      setAuctionTurnPlayerId(null);
      return;
    }

    if (!auctionResponderId && remainingActiveIds.length === 1) {
      const winnerId = remainingActiveIds[0];
      setAuctionResponderId(winnerId);
      setAuctionCurrentBid(currentQuestion.points);
      setQuestionPhase("auction_answering");
      setActiveResponderId(winnerId);
      setAuctionTurnPlayerId(null);
      return;
    }

    if (!auctionResponderId && remainingActiveIds.length === 0) {
      closeCurrentQuestion(currentQuestion, chooserPlayerId ?? defaultChooserPlayerId);
      return;
    }

    const nextTurn = getNextAuctionTurn(auctionTurnPlayerId, nextPassed);
    setAuctionTurnPlayerId(nextTurn);
  }, [
    currentQuestion,
    questionPhase,
    auctionTurnPlayerId,
    auctionPassedPlayerIds,
    players,
    auctionResponderId,
    closeCurrentQuestion,
    chooserPlayerId,
    defaultChooserPlayerId,
    getNextAuctionTurn,
  ]);

  const handleSubmitAnswer = useCallback(
    (value: string, playerId: string) => {
      if (!currentQuestion) return;
      if (!activeResponderId || playerId !== activeResponderId) return;
      const expectedAnswer = specialAnswer ?? currentQuestion.answer;
      const isCorrect = normalizeAnswer(value) === normalizeAnswer(expectedAnswer);

      if (questionPhase === "cat_answering") {
        if (!catStake || !catTargetPlayerId) return;
        const delta = isCorrect ? catStake : -catStake;
        setPlayers((prev) =>
          prev.map((player) => (player.id === playerId ? { ...player, score: player.score + delta } : player))
        );
        resolveAnswerWithDelay({
          isCorrect,
          onAfterDelay: () => closeCurrentQuestion(currentQuestion, catTargetPlayerId),
        });
        return;
      }

      if (questionPhase === "auction_answering") {
        if (!auctionCurrentBid || !auctionResponderId) return;
        const delta = isCorrect ? auctionCurrentBid : -auctionCurrentBid;
        setPlayers((prev) =>
          prev.map((player) => (player.id === playerId ? { ...player, score: player.score + delta } : player))
        );
        resolveAnswerWithDelay({
          isCorrect,
          onAfterDelay: () => closeCurrentQuestion(currentQuestion, auctionResponderId),
        });
        return;
      }

      if (questionPhase !== "answering") return;
      if (!canPlayerAnswer(playerId, failedResponderIds)) return;
      const answeringState = moveToAnsweringState(runtimeState, playerId);
      setQuestionPhase(answeringState.questionPhase);
      const delta = getScoreDelta(currentQuestion, value);
      setActiveResponderId(answeringState.activeResponderId);
      setPlayers((prev) =>
        prev.map((player) => (player.id === playerId ? { ...player, score: player.score + delta } : player))
      );
      if (!isCorrect) {
        setFailedResponderIds((prev) => (prev.includes(playerId) ? prev : [...prev, playerId]));
      }

      const nextFailedResponderIds = failedResponderIds.includes(playerId)
        ? failedResponderIds
        : [...failedResponderIds, playerId];

      resolveAnswerWithDelay({
        isCorrect,
        onAfterDelay: () => {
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
        },
      });
    },
    [
      currentQuestion,
      activeResponderId,
      failedResponderIds,
      closeCurrentQuestion,
      chooserPlayerId,
      defaultChooserPlayerId,
      players,
      runtimeState,
      questionPhase,
      specialAnswer,
      catStake,
      catTargetPlayerId,
      auctionCurrentBid,
      auctionResponderId,
      resolveAnswerWithDelay,
    ]
  );

  useEffect(() => {
    if (!isHydrated) return;
    savePlayers(players);
  }, [isHydrated, players]);

  useEffect(() => {
    if (view !== "question") return;
    if (!currentQuestion || currentQuestion.type !== "auction") return;
    if (questionPhase !== "auction_bidding") return;
    if (auctionTurnPlayerId !== null || auctionResponderId !== null) return;
    const timeoutId = window.setTimeout(() => {
      closeCurrentQuestion(currentQuestion, chooserPlayerId ?? defaultChooserPlayerId);
    }, 3500);
    return () => window.clearTimeout(timeoutId);
  }, [
    view,
    currentQuestion,
    questionPhase,
    auctionTurnPlayerId,
    auctionResponderId,
    closeCurrentQuestion,
    chooserPlayerId,
    defaultChooserPlayerId,
  ]);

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
    isHydrated,
    roundId,
    view,
    currentQuestionId: currentQuestion?.id ?? null,
    answeredCellKeys,
    runtimeState: runtimeState ?? INITIAL_QUESTION_RUNTIME_STATE,
    specialState,
  });

  const catStakeOptions = roundId === "2" ? [200, 1000] : [100, 500];
  const auctionMinimumBid = currentQuestion?.points ?? 0;
  const auctionTurnPlayer = players.find((player) => player.id === auctionTurnPlayerId) ?? null;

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
    specialLabel,
    specialQuestion,
    catTargetPlayerId,
    catStake,
    catStakeOptions,
    auctionCurrentBid,
    auctionResponderId,
    auctionTurnPlayerId,
    auctionMinimumBid,
    auctionTurnPlayerMaxBid: auctionTurnPlayer?.score ?? null,
    handleSelectCatTarget,
    handleSelectCatStake,
    handleAuctionPlaceBid,
    handleAuctionPass,
  };
}


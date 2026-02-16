"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import Navbar from "@/components/ui/Navbar";
import RoundBoardView from "@/components/round/RoundBoardView";
import RoundQuestionView from "@/components/round/RoundQuestionView";
import {round1Data} from "@/lib/game/data/round1";
import { generateRoundLayout, isRoundDataValid, findQuestionByCell, getCellKey  } from "@/lib/game/generateRoundLayout";
import type { RoundQuestion } from "@/types/game";
import { loadPlayers, loadRoundState, savePlayers, saveRoundState } from "@/lib/storage/gameStorage";


type View = "board" | "question";

type RoundPageClientProps = {
  roundId: string;
};

type RoundPlayer = {
  id: string;
  name: string;
  score: number;
};

const INITIAL_PLAYERS: RoundPlayer[] = [
  { id: "p1", name: "Player 1", score: 0 },
  { id: "p2", name: "Player 2", score: 0 },
  { id: "p3", name: "Player 3", score: 0 },
];

export default function RoundPageClient({ roundId }: RoundPageClientProps) {
  const round = useMemo(() => {
    return generateRoundLayout(round1Data);
  }, []);

  const findQuestionById = useCallback(
    (questionId: number | null): RoundQuestion | null => {
      if (!questionId) return null;
      for (const topic of round.topics) {
        const question = topic.questions.find((item) => item.id === questionId);
        if (question) return question;
      }
      return null;
    },
    [round.topics]
  );

  const storedRoundState = useMemo(() => loadRoundState(roundId), [roundId]);
  const initialCurrentQuestion = findQuestionById(storedRoundState?.currentQuestionId ?? null);
  const initialView: View =
    storedRoundState?.view === "question" && initialCurrentQuestion ? "question" : "board";

  const [view, setView] = useState<View>(initialView);
  const [currentQuestion, setCurrentQuestion] = useState<RoundQuestion | null>(initialCurrentQuestion);
  const [players, setPlayers] = useState<RoundPlayer[]>(() => loadPlayers() ?? INITIAL_PLAYERS);
  const isRoundValid = useMemo(() => isRoundDataValid(round), [round]);
  const [answeredCellKeys, setAnsweredCellKeys] = useState<string[]>(
    storedRoundState?.answeredCellKeys ?? []
  );
  
  const handleCellClick = useCallback((topicIndex: number, points: number) => {
    const cellKey = getCellKey(topicIndex, points);
    if (answeredCellKeys.includes(cellKey)) return;

    const question = findQuestionByCell(round.topics, topicIndex, points)
    if (!question) return;

    setCurrentQuestion(question);
    setView("question");
  }, [round.topics, answeredCellKeys]);

  const closeCurrentQuestion = useCallback(() => {
    if (currentQuestion) {
      const cellKey = getCellKey(currentQuestion.topicId, currentQuestion.points);
      setAnsweredCellKeys((prev) => {
        if (prev.includes(cellKey)) return prev;
        return [...prev, cellKey];
      });
    }
    setCurrentQuestion(null)
    setView("board");
  }, [currentQuestion]);

  const normalizeAnswer = (value: string) => value.trim().toLowerCase();

  const handleSubmitAnswer = useCallback((value: string, playerId: string) => {
    if (!currentQuestion) return;
    const isCorrect = normalizeAnswer(value) === normalizeAnswer(currentQuestion.answer);
    const delta = isCorrect ? currentQuestion.points : -currentQuestion.points;
    setPlayers((prev) =>
      prev.map((player) =>
        player.id === playerId
          ? { ...player, score: player.score + delta }
          : player
      )
    );
    closeCurrentQuestion();
  }, [currentQuestion, closeCurrentQuestion]);

  useEffect(() => {
    savePlayers(players);
  }, [players]);

  useEffect(() => {
    saveRoundState(roundId, {
      roundId,
      view,
      currentQuestionId: currentQuestion?.id ?? null,
      answeredCellKeys,
    });
  }, [roundId, view, currentQuestion, answeredCellKeys]);

  if (!isRoundValid) {
    return <div>Ошибка: данные раунда невалидны</div>;
  }


  return (
    <div
      className="min-h-screen flex flex-col items-center"
      style={{ backgroundColor: "var(--color-background-light)" }}
    >
      <Navbar
        title={`РАУНД ${roundId}`}
        leftLabel="Твоя игра"
        showRightIcons
      />
      <div
        className="flex-1 w-full flex gap-4 min-h-0 overflow-hidden"
        style={{
          maxWidth: "var(--content-max-width)",
          marginTop: "var(--content-margin)",
          marginBottom: "var(--content-margin)",
          marginLeft: "var(--content-margin)",
          marginRight: "var(--content-margin)",
          paddingLeft: 0,
          paddingRight: 0,
        }}
      >
        {view === "board" && (
          <RoundBoardView
            topics={round.topics}
            answeredCellKeys={answeredCellKeys}
            onCellClick={handleCellClick}
            players={players}
          />
        )}
        {view === "question" && (
          <RoundQuestionView
            question={currentQuestion}
            players={players.map((player) => ({ id: player.id, name: player.name }))}
            onBack={closeCurrentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
          />
        )}
      </div>
    </div>
  );
}

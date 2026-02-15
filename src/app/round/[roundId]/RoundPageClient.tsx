"use client";

import React, { useState, useCallback } from "react";
import Navbar from "@/components/ui/Navbar";
import RoundBoardView from "@/components/round/RoundBoardView";
import RoundQuestionView from "@/components/round/RoundQuestionView";

type View = "board" | "question";

type RoundPageClientProps = {
  roundId: string;
};

export default function RoundPageClient({ roundId }: RoundPageClientProps) {
  const [view, setView] = useState<View>("board");
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const [selectedPoints, setSelectedPoints] = useState<number | null>(null);

  const handleCellClick = useCallback((topicIndex: number, points: number) => {
    setSelectedTopic(topicIndex);
    setSelectedPoints(points);
    setView("question");
  }, []);

  const handleBackFromQuestion = useCallback(() => {
    setView("board");
    setSelectedTopic(null);
    setSelectedPoints(null);
  }, []);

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
        {view === "board" && <RoundBoardView onCellClick={handleCellClick} />}
        {view === "question" && (
          <RoundQuestionView
            selectedTopic={selectedTopic}
            selectedPoints={selectedPoints}
            onBack={handleBackFromQuestion}
          />
        )}
      </div>
    </div>
  );
}

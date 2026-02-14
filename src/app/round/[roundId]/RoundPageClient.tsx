"use client";

import React, { useState, useCallback } from "react";
import Navbar from "@/components/ui/Navbar";
import RoundPlayerCard from "@/components/round/RoundPlayerCard";

const TOPICS_COUNT = 5;
const POINTS = [100, 200, 300, 400, 500];
const SIDEBAR_PLAYERS = [
  { name: "Имя", score: "200$" },
  { name: "Имя", score: "200$" },
  { name: "Имя", score: "200$" },
];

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
        {view === "board" && (
          <>
            {/* Основной блок: только доска */}
            <main
              className="flex-1 min-w-0 flex flex-col overflow-hidden rounded-xl border-2 border-[var(--color-border)]"
              style={{
                padding: "var(--content-margin)",
                backgroundColor: "var(--color-background-dark)",
                borderStyle: "solid",
              }}
            >
              <div
                className="flex-1 grid gap-3 min-h-0"
                style={{
                  gridTemplateColumns: "minmax(250px, 1fr) repeat(5, 1fr)",
                  gridTemplateRows: `repeat(${TOPICS_COUNT}, 1fr)`,
                  gridAutoRows: "1fr",
                }}
              >
                {Array.from({ length: TOPICS_COUNT }, (_, topicIndex) => (
                  <React.Fragment key={topicIndex}>
                    <button
                      type="button"
                      onClick={() => handleCellClick(topicIndex, 0)}
                      className={[
                        "rounded-xl border-2 border-[var(--color-border)] flex items-center justify-center",
                        "bg-[var(--color-background-dark)] hover:border-[var(--color-accent)]/50",
                        "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]",
                        "text-center font-medium transition-colors",
                      ].join(" ")}
                      style={{
                        color: "var(--color-text)",
                        fontSize: "var(--font-size-h7)",
                      }}
                    >
                      Название темы
                    </button>
                    {POINTS.map((points) => (
                      <button
                        key={points}
                        type="button"
                        onClick={() => handleCellClick(topicIndex, points)}
                        className={[
                          "rounded-xl border-2 border-[var(--color-border)] flex items-center justify-center",
                          "bg-[var(--color-background-dark)] hover:border-[var(--color-accent)]/50",
                          "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]",
                          "font-semibold transition-colors",
                        ].join(" ")}
                        style={{
                          color: "var(--color-text)",
                          fontSize: "var(--font-size-h6)",
                        }}
                      >
                        {points}
                      </button>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </main>

            {/* Слайдер: отдельный блок с карточками игроков */}
            <aside
              className="shrink-0 flex flex-col gap-3 rounded-xl border-2 border-[var(--color-border)] p-3 overflow-auto"
              style={{
                minWidth: 180,
                minHeight: 300,
                width: 200,
                maxWidth: 220,
                backgroundColor: "var(--color-background-dark)",
                borderStyle: "solid",
              }}
            >
              {SIDEBAR_PLAYERS.map((player, index) => (
                <RoundPlayerCard key={index} name={player.name} score={player.score} />
              ))}
            </aside>
          </>
        )}

        {view === "question" && (
          <main
            className="flex-1 min-w-0 flex flex-col overflow-hidden rounded-xl border-2 border-[var(--color-border)]"
            style={{
              padding: "var(--content-margin)",
              backgroundColor: "var(--color-background-dark)",
              borderStyle: "solid",
            }}
          >
            <div className="flex flex-col items-center justify-center gap-8 flex-1">
            <p className="text-white/90" style={{ fontSize: "var(--font-size-h5)" }}>
              Вопрос (заглушка)
            </p>
            {selectedTopic !== null && selectedPoints !== null && (
              <p className="text-white/70" style={{ fontSize: "var(--font-size-h7)" }}>
                Тема {selectedTopic + 1}, {selectedPoints} очков
              </p>
            )}
            <button
              type="button"
              onClick={handleBackFromQuestion}
              className={[
                "px-6 py-3 rounded-xl border-2 border-[var(--color-border)]",
                "bg-[var(--color-background-dark)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)]/20",
                "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition-colors",
              ].join(" ")}
              style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}
            >
              Назад к табло
            </button>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

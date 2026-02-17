import React, { useState } from "react";
import type { RoundQuestion } from "@/types/game";

const BACK_BUTTON_CLASS = [
  "px-6 py-3 rounded-xl border-2 border-(--color-border)",
  "bg-(--color-background-dark) hover:border-(--color-accent) hover:bg-(--color-accent)/20",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent) transition-colors",
].join(" ");

type RoundQuestionViewProps = {
  question: RoundQuestion | null;
  players: Array<{ id: string; name: string }>;
  onBack: () => void;
  onSubmitAnswer: (value: string, playerId: string) => void;
};

export default function RoundQuestionView({
  question,
  players,
  onBack,
  onSubmitAnswer,
}: RoundQuestionViewProps) {
  const [answerInput, setAnswerInput] = useState("");
  const [selectedPlayerId, setSelectedPlayerId] = useState(players[0]?.id ?? "");
  const isSelectedPlayerPresent = players.some((player) => player.id === selectedPlayerId);
  const activePlayerId = isSelectedPlayerPresent ? selectedPlayerId : players[0]?.id || "";

  const handleSubmit = () => {
    if (!activePlayerId) return;
    onSubmitAnswer(answerInput, activePlayerId);
    setAnswerInput("");
  };

  return (
    <main
      className="flex-1 min-w-0 flex flex-col overflow-hidden rounded-xl border-2 border-(--color-border)"
      style={{
        padding: "var(--content-margin)",
        backgroundColor: "var(--color-background-dark)",
        borderStyle: "solid",
      }}
    >
      <div className="flex flex-col items-center justify-center gap-8 flex-1">
        <p className="text-white/90" style={{ fontSize: "var(--font-size-h5)" }}>
          {question?.question ?? "Вопрос не найден"}
        </p>
        {question && (
          <p className="text-white/70" style={{ fontSize: "var(--font-size-h7)" }}>
            Тема #{question.topicId}, {question.points} очков
          </p>
        )}
        <div className="w-full max-w-xl flex flex-col gap-3">
          <select
            value={activePlayerId}
            onChange={(event) => setSelectedPlayerId(event.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-(--color-border) bg-(--color-background-dark) text-white focus:outline-none focus:ring-2 focus:ring-(--color-accent)"
            style={{ fontSize: "var(--font-size-h7)" }}
          >
            {players.map((player) => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={answerInput}
            onChange={(event) => setAnswerInput(event.target.value)}
            placeholder="Введите ответ"
            className="w-full px-4 py-3 rounded-xl border-2 border-(--color-border) bg-transparent text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-(--color-accent)"
            style={{ fontSize: "var(--font-size-h7)" }}
          />
          <button
            type="button"
            onClick={handleSubmit}
            className={BACK_BUTTON_CLASS}
            style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}
            disabled={!question || !activePlayerId}
          >
            Проверить
          </button>
        </div>
        <button
          type="button"
          onClick={onBack}
          className={BACK_BUTTON_CLASS}
          style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}
        >
          Назад к табло
        </button>
      </div>
    </main>
  );
}

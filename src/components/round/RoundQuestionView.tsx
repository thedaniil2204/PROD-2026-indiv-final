import React from "react";

const BACK_BUTTON_CLASS = [
  "px-6 py-3 rounded-xl border-2 border-(--color-border)",
  "bg-(--color-background-dark) hover:border-(--color-accent) hover:bg-(--color-accent)/20",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent) transition-colors",
].join(" ");

type RoundQuestionViewProps = {
  selectedTopic: number | null;
  selectedPoints: number | null;
  onBack: () => void;
};

export default function RoundQuestionView({
  selectedTopic,
  selectedPoints,
  onBack,
}: RoundQuestionViewProps) {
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
          Вопрос (заглушка)
        </p>
        {selectedTopic !== null && selectedPoints !== null && (
          <p className="text-white/70" style={{ fontSize: "var(--font-size-h7)" }}>
            Тема {selectedTopic + 1}, {selectedPoints} очков
          </p>
        )}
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

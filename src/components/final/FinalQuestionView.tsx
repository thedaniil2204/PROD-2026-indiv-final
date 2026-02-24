import type { FinalParticipant } from "@/lib/storage/finalStorage";

type FinalQuestionViewProps = {
  player: FinalParticipant | null;
  topic: string;
  questionText: string;
  remainingSeconds: number;
  answerInput: string;
  onAnswerInputChange: (value: string) => void;
  onSubmit: () => void;
  /** Показывается только в dev mode */
  devCorrectAnswer?: string;
};

export default function FinalQuestionView({
  player,
  topic,
  questionText,
  remainingSeconds,
  answerInput,
  onAnswerInputChange,
  onSubmit,
  devCorrectAnswer,
}: FinalQuestionViewProps) {
  if (!player) return null;
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const timerText = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return (
    <section className="w-full max-w-5xl mx-auto px-2 py-2">
      <h2 className="text-center text-white mb-1">Финальный вопрос</h2>
      {devCorrectAnswer != null && (
        <p
          className="text-center mb-2 rounded px-3 py-1.5 text-sm"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "var(--color-background-dark)",
          }}
          title="Ответ (dev)"
        >
          Ответ (dev): {devCorrectAnswer}
        </p>
      )}
      <p className="text-center text-white/80 mb-4">Отвечает: {player.name}</p>
      <div className="flex justify-center mb-4">
        <div
          className="w-40 h-40 rounded-full border-4 flex items-center justify-center text-2xl"
          style={{ borderColor: "var(--color-text)", color: "var(--color-text)" }}
        >
          {timerText}
        </div>
      </div>
      <p className="mx-auto mb-2 max-w-xl rounded-xl bg-(--color-background-light) px-4 py-2 text-center text-white/90">
        Тема: {topic}
      </p>
      <p className="mx-auto mb-4 max-w-4xl rounded-xl bg-(--color-background-light) px-5 py-3 text-center text-white">
        {questionText}
      </p>
      <div className="mx-auto max-w-xl flex gap-3">
        <input
          type="text"
          value={answerInput}
          onChange={(event) => onAnswerInputChange(event.target.value)}
          className="flex-1 rounded-xl border-2 border-(--color-border) bg-(--color-background-light) px-4 py-2 text-white"
          placeholder="Ваш ответ"
        />
        <button
          type="button"
          onClick={onSubmit}
          className="px-5 py-2 rounded-xl border-2 border-(--color-border) text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors btn-hover-scale"
        >
          Ответить
        </button>
      </div>
    </section>
  );
}

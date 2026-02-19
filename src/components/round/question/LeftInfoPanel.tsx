import type { RoundQuestion } from "@/types/game";

type LeftInfoPanelProps = {
  specialLabel: string | null;
  activeResponderName: string | null;
  playersHotkeysText: string;
  question: RoundQuestion | null;
};

export default function LeftInfoPanel({
  specialLabel,
  activeResponderName,
  playersHotkeysText,
  question,
}: LeftInfoPanelProps) {
  return (
    <section className="w-[350px] max-w-full rounded-2xl px-4 py-3 bg-(--color-background-light) text-white/85 h-[190px] flex flex-col justify-center">
      {specialLabel && (
        <p style={{ fontSize: "var(--font-size-h7)" }}>
          Спецрежим: <span className="text-white font-medium">{specialLabel}</span>
        </p>
      )}
      <p style={{ fontSize: "var(--font-size-h7)" }}>
        Отвечает: <span className="text-white font-medium">{activeResponderName ?? "еще не выбран"}</span>
      </p>
      <p style={{ fontSize: "var(--font-size-h7)" }}>
        Клавиши: <span className="text-white font-medium">{playersHotkeysText}</span>
      </p>
      {question && (
        <p className="text-white/75" style={{ fontSize: "var(--font-size-h7)" }}>
          Тема #{question.topicId}, {question.points} очков
        </p>
      )}
    </section>
  );
}

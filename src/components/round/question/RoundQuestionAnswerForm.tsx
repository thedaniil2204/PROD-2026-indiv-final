import RoundQuestionActionButton from "@/components/round/question/RoundQuestionActionButton";

type RoundQuestionAnswerFormProps = {
  answerInput: string;
  onAnswerInputChange: (value: string) => void;
  onSubmit: () => void;
  isDisabled: boolean;
};

export default function RoundQuestionAnswerForm({
  answerInput,
  onAnswerInputChange,
  onSubmit,
  isDisabled,
}: RoundQuestionAnswerFormProps) {
  return (
    <div className="w-full max-w-[760px] flex flex-wrap items-center justify-center gap-3">
      <input
        type="text"
        value={answerInput}
        onChange={(event) => onAnswerInputChange(event.target.value)}
        placeholder="Введите ответ"
        className="w-[520px] max-w-full px-4 py-2 rounded-xl border-2 border-(--color-border) bg-(--color-background-light) text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-(--color-accent)"
        style={{ fontSize: "var(--font-size-h7)" }}
        disabled={isDisabled}
      />
      <RoundQuestionActionButton onClick={onSubmit} disabled={isDisabled}>
        Проверить
      </RoundQuestionActionButton>
    </div>
  );
}

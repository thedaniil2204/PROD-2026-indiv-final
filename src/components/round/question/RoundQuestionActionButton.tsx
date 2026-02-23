import type { ReactNode } from "react";

type RoundQuestionActionButtonProps = {
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
};

const BUTTON_CLASS = [
  "px-6 py-3 rounded-xl border-2 border-(--color-border)",
  "bg-(--color-background-dark) hover:border-(--color-accent) hover:bg-(--color-accent)/20",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent) transition-colors btn-hover-scale",
].join(" ");

export default function RoundQuestionActionButton({
  onClick,
  children,
  disabled,
}: RoundQuestionActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={BUTTON_CLASS}
      style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

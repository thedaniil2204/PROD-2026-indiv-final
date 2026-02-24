import React from "react";


const ACTION_BUTTON_CLASS = [
  "flex items-center justify-center rounded-full border-2 border-(--color-border)",
  "bg-(--color-background-dark) hover:border-(--color-accent) hover:bg-(--color-accent)/20",
  "transition-colors focus:outline-none focus:ring-2 focus:ring-(--color-accent) btn-hover-scale",
].join(" ");

type IconActionButtonProps = {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
};

export function IconActionButton({ label, onClick, children }: IconActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={ACTION_BUTTON_CLASS}
      style={{
        width: 56,
        height: 56,
        color: "var(--color-text)",
      }}
      aria-label={label}
    >
      {children}
    </button>
  );
}


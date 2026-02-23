import React from "react";

type AddPlayerButtonProps = {
  onClick?: () => void;
  disabled?: boolean;
  "aria-label"?: string;
};

export default function AddPlayerButton({ onClick, disabled, "aria-label": ariaLabel }: AddPlayerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-12 h-12 rounded-full border-2 border-(--color-border) flex items-center justify-center text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed btn-hover-scale"
      aria-label={ariaLabel ?? "Добавить игрока"}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>
  );
}

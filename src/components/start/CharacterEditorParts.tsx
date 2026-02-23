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

type CharacterOptionProps = {
  index: number;
  isSelected: boolean;
  onSelect: (index: number) => void;
};

export function CharacterOption({ index, isSelected, onSelect }: CharacterOptionProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      className={[
        "flex items-center justify-center rounded-xl border-2 transition-colors",
        "hover:border-(--color-accent) hover:bg-(--color-accent)/20 focus:outline-none focus:ring-2 focus:ring-(--color-accent) btn-hover-scale",
        isSelected
          ? "border-(--color-accent) bg-(--color-accent)/10"
          : "border-(--color-border) bg-(--color-background-dark)",
      ].join(" ")}
      aria-label={`Персонаж ${index + 1}`}
      aria-pressed={isSelected}
    >
    </button>
  );
}

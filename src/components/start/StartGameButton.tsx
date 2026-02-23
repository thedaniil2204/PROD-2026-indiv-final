import React from "react";

type StartGameButtonProps = {
  onClick?: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
};

export default function StartGameButton({ onClick, disabled, children }: StartGameButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full max-w-xs rounded-xl font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed btn-hover-scale"
      style={{
        paddingTop: "var(--btn-start-padding-y)",
        paddingBottom: "var(--btn-start-padding-y)",
        paddingLeft: "var(--btn-start-padding-x)",
        paddingRight: "var(--btn-start-padding-x)",
        backgroundColor: "var(--color-accent)",
        fontSize: "var(--btn-start-font-size)",
      }}
    >
      {children ?? "Начать"}
    </button>
  );
}

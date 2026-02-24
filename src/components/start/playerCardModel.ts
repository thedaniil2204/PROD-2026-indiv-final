import type React from "react";

export function formatKeyLabel(key: string): string {
  if (key === " ") return "Пробел";
  return key || "";
}

export function getPressedKey(event: React.KeyboardEvent<HTMLInputElement>): string {
  if (event.key.length === 1) return event.key;
  if (event.code === "Space") return " ";
  return event.key;
}

export const CARD_CLASS = [
  "flex flex-col items-center gap-3 rounded-xl",
  "border border-(--color-border) transition-colors",
  "hover:border-(--color-accent) hover:bg-(--color-accent)/20 cursor-default",
].join(" ");

/** Без своей рамки — рамка задаётся только у PlayerAvatar, чтобы не было двойной рамки. */
export const AVATAR_BUTTON_CLASS = [
  "rounded-lg flex items-center justify-center cursor-pointer overflow-hidden",
  "hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-(--color-accent) shrink-0",
].join(" ");

export const INPUT_BASE_CLASS = [
  "w-full px-2 py-1.5 rounded-lg border border-(--color-border)",
  "bg-transparent text-center",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent)",
].join(" ");


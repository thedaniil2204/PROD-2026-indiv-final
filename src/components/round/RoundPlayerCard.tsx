"use client";

import React from "react";
import Image from "next/image";

export type RoundPlayerCardProps = {
  name: string;
  score: string;
};

export default function RoundPlayerCard({ name, score }: RoundPlayerCardProps) {
  return (
    <article
      className={[
        "flex flex-col items-center gap-2 rounded-xl",
        "border border-[var(--color-border)] transition-colors",
        "bg-[var(--color-background-light)]",
      ].join(" ")}
      style={{
        width: "100%",
        minWidth: "var(--round-card-min-width)",
        minHeight: "var(--round-card-min-height)",
        padding: "var(--round-card-padding)",
      }}
    >
      <div
        className={[
          "rounded-lg border-2 border-[var(--color-border)]",
          "flex items-center justify-center shrink-0 overflow-hidden",
        ].join(" ")}
        style={{
          width: "var(--round-card-avatar-size)",
          height: "var(--round-card-avatar-size)",
        }}
      >
        <Image
          src="/fi_user.svg"
          alt=""
          width={40}
          height={40}
          className="shrink-0"
          aria-hidden
        />
      </div>
      <div className="flex items-center justify-center gap-2 w-full min-w-0">
        <span
          className="truncate font-medium"
          style={{ color: "var(--color-text)", fontSize: "var(--round-card-input-font-size)" }}
        >
          {name || "Имя"}
        </span>
        <span
          className="font-semibold shrink-0"
          style={{ color: "var(--color-money)", fontSize: "var(--round-card-input-font-size)" }}
        >
          {score}
        </span>
      </div>
    </article>
  );
}

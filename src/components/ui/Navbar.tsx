"use client";

import React from "react";

type NavbarProps = {
  title: string;
};

export default function Navbar({ title }: NavbarProps) {
  return (
    <div
      className="w-full flex justify-center"
      style={{
        marginTop: "var(--content-margin)",
        paddingLeft: "var(--content-margin)",
        paddingRight: "var(--content-margin)",
      }}
    >
      <nav
        className="flex items-center justify-center w-full px-6 py-4 border-b border-[var(--color-border)]"
        aria-label="Навигация"
        style={{
          maxWidth: "var(--content-max-width)",
          backgroundColor: "var(--color-background-dark)",
          borderWidth: "var(--border-size)",
          borderColor: "var(--color-border)",
          borderRadius: "var(--radius-normal)",
          borderStyle: "solid",
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ backgroundColor: "var(--color-accent)" }}
            aria-hidden
          />
          <h1
            className="font-semibold text-white"
            style={{ fontSize: "var(--font-size-h6)" }}
          >
            {title}
          </h1>
        </div>
      </nav>
    </div>
  );
}

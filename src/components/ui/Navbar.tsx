"use client";

import React from "react";
import Image from "next/image";

type NavbarProps = {
  title: string;
  leftLabel?: string;
  showRightIcons?: boolean;
};

export default function Navbar({ title, leftLabel, showRightIcons }: NavbarProps) {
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
        className="flex items-center justify-between w-full px-6 py-4 border-b border-(--color-border)"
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
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {leftLabel ? (
            <>
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: "var(--color-accent)" }}
                aria-hidden
              />
              <span
                className="font-medium truncate"
                style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}
              >
                {leftLabel}
              </span>
            </>
          ) : (
            <span />
          )}
        </div>
        <h1
          className="font-semibold shrink-0 px-4"
          style={{ fontSize: "var(--font-size-h6)", color: "var(--color-text)" }}
        >
          {title}
        </h1>
        <div className="flex items-center gap-3 min-w-0 flex-1 justify-end">
          {showRightIcons ? (
            <>
              <button
                type="button"
                className="p-1 rounded-lg hover:bg-white/10 transition-colors flex items-center justify-center"
                aria-label="Корзина"
              >
                <Image
                  src="/cart.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="shrink-0"
                  style={{ width: 24, height: 24 }}
                />
              </button>
              <button
                type="button"
                className="p-1 rounded-lg hover:bg-white/10 transition-colors flex items-center justify-center"
                aria-label="Настройки"
              >
                <Image
                  src="/Slider_03.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="shrink-0"
                  style={{ width: 24, height: 24 }}
                />
              </button>
            </>
          ) : (
            <span />
          )}
        </div>
      </nav>
    </div>
  );
}

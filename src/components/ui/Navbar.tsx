"use client";

import React from "react";
import Image from "next/image";
import { useDevMode } from "@/features/dev/model/DevModeProvider";
import { useTheme } from "@/features/theme/model/ThemeProvider";

type NavbarProps = {
  title: string;
  leftLabel?: string;
  showRightIcons?: boolean;
  /** Цвет заголовка (например для "Совершенно верно" / "Не в этот раз") */
  titleColor?: string;
};

function SunIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden>
      <g clipPath="url(#sun-clip)">
        <path d="M12 21V23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18.36 18.36L19.78 19.78" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.22 19.78L5.64 18.36" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 12H23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M1 12H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 17C14.7614 17 17 14.7614 17 12C17 9.23858 14.7614 7 12 7C9.23858 7 7 9.23858 7 12C7 14.7614 9.23858 17 12 17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.22 4.22L5.64 5.64" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 1V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <defs>
        <clipPath id="sun-clip"><rect width="24" height="24" fill="white" /></clipPath>
      </defs>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden>
      <path d="M21 12.79C20.8427 14.4922 20.2039 16.1144 19.1582 17.4668C18.1126 18.8192 16.7035 19.8458 15.0957 20.4265C13.4879 21.0073 11.748 21.1181 10.0795 20.7461C8.41102 20.3741 6.88299 19.5345 5.67423 18.3258C4.46546 17.117 3.62594 15.589 3.25391 13.9205C2.88188 12.252 2.99272 10.5121 3.57346 8.9043C4.1542 7.29651 5.18083 5.88737 6.53321 4.84175C7.8856 3.79614 9.5078 3.15731 11.21 3C10.2134 4.34827 9.73385 6.00945 9.85853 7.68141C9.98322 9.35338 10.7039 10.9251 11.8894 12.1106C13.0749 13.2961 14.6466 14.0168 16.3186 14.1415C17.9906 14.2662 19.6517 13.7866 21 12.79V12.79Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Navbar({ title, leftLabel, showRightIcons, titleColor }: NavbarProps) {
  const { isDevMode, toggleDevMode } = useDevMode();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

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
        data-onboarding="navbar"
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
          style={{ fontSize: "var(--font-size-h6)", color: titleColor ?? "var(--color-text)" }}
        >
          {title}
        </h1>
        <div className="flex items-center gap-3 min-w-0 flex-1 justify-end">
          {showRightIcons ? (
            <>
              <button
                type="button"
                onClick={toggleTheme}
                className="p-1 rounded-lg border-2 border-transparent hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors flex items-center justify-center"
                style={{
                  backgroundColor: isLight ? "rgba(146, 50, 235, 0.2)" : "transparent",
                  outline: isLight ? "1px solid var(--color-accent)" : "none",
                  color: "var(--color-text)",
                }}
                aria-label={isLight ? "Включить тёмную тему" : "Включить светлую тему"}
                aria-pressed={isLight}
              >
                {isLight ? <MoonIcon /> : <SunIcon />}
              </button>
              <button
                type="button"
                onClick={toggleDevMode}
                className="p-1 rounded-lg border-2 border-transparent hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors flex items-center justify-center"
                style={{
                  backgroundColor: isDevMode ? "rgba(146, 50, 235, 0.2)" : "transparent",
                  outline: isDevMode ? "1px solid var(--color-accent)" : "none",
                }}
                aria-label={isDevMode ? "Выключить dev mode" : "Включить dev mode"}
                aria-pressed={isDevMode}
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

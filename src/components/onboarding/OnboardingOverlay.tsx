"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ONBOARDING_STEPS } from "@/features/onboarding/onboardingSteps";

type OnboardingOverlayProps = {
  onComplete: () => void;
};

type Rect = { top: number; left: number; width: number; height: number } | null;

function getTargetRect(target: string): Rect {
  if (typeof document === "undefined") return null;
  const el = document.querySelector(`[data-onboarding="${target}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

export default function OnboardingOverlay({ onComplete }: OnboardingOverlayProps) {
  const [step, setStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<Rect>(null);
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;
  const hasTarget = Boolean(current?.target);

  const updateRect = useCallback(() => {
    if (!current?.target) {
      setSpotlightRect(null);
      return;
    }
    setSpotlightRect(getTargetRect(current.target));
  }, [current?.target]);

  useEffect(() => {
    updateRect();
  }, [updateRect, step]);

  useEffect(() => {
    if (!hasTarget) return;
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);
    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [hasTarget, updateRect]);

  const handleNext = () => {
    if (isLast) {
      onComplete();
      return;
    }
    setStep((s) => s + 1);
  };

  const showSpotlight = hasTarget && spotlightRect && spotlightRect.width > 0 && spotlightRect.height > 0;

  const backdropStyle = {
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    pointerEvents: "auto" as const,
    zIndex: 1,
  };

  return (
    <div
      className="fixed inset-0 z-100 flex flex-col items-center justify-center p-6 pointer-events-none"
      style={{ color: "var(--color-text)" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      aria-describedby="onboarding-body"
    >
      {showSpotlight && spotlightRect ? (
        <>
          <div className="absolute left-0 top-0 right-0" style={{ height: spotlightRect.top, ...backdropStyle }} aria-hidden />
          <div className="absolute left-0" style={{ top: spotlightRect.top, width: spotlightRect.left, height: spotlightRect.height, ...backdropStyle }} aria-hidden />
          <div className="absolute" style={{ left: spotlightRect.left + spotlightRect.width, top: spotlightRect.top, right: 0, height: spotlightRect.height, ...backdropStyle }} aria-hidden />
          <div className="absolute left-0 right-0 bottom-0" style={{ top: spotlightRect.top + spotlightRect.height, ...backdropStyle }} aria-hidden />
        </>
      ) : (
        <div className="absolute inset-0" style={backdropStyle} aria-hidden />
      )}

      <div
        className="flex flex-col items-center gap-6 max-w-lg text-center relative pointer-events-auto"
        style={{ fontSize: "var(--font-size-h6)", zIndex: 50 }}
      >
        <div
          className="rounded-xl border border-(--color-border) p-6 w-full max-w-md"
          style={{
            backgroundColor: "var(--color-background-dark)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
          }}
        >
          <h2
            id="onboarding-title"
            className="font-bold"
            style={{ fontSize: "var(--font-size-h4)" }}
          >
            {current.title}
          </h2>
          <p id="onboarding-body" className="leading-relaxed opacity-90 mt-2">
            {current.body}
          </p>
          <div className="flex items-center justify-center gap-4 mt-6 flex-wrap">
            {ONBOARDING_STEPS.length > 1 && (
              <div className="flex gap-2" aria-hidden>
                {ONBOARDING_STEPS.map((_, i) => (
                  <span
                    key={i}
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        i === step ? "var(--color-accent)" : "var(--color-border)",
                      opacity: i === step ? 1 : 0.5,
                    }}
                  />
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="px-6 py-3 rounded-xl border-2 border-(--color-border) font-medium transition-colors hover:border-(--color-accent) hover:bg-(--color-accent)/20 btn-hover-scale focus:outline-none focus:ring-2 focus:ring-(--color-accent)"
              style={{ color: "var(--color-text)" }}
            >
              {isLast ? "Начать" : "Далее"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import OnboardingOverlay from "../../components/onboarding/OnboardingOverlay";
import { ONBOARDING_SEEN_KEY } from "./onboardingSteps";

function hasSeenOnboarding(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(ONBOARDING_SEEN_KEY) === "1";
}

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    setShowOverlay(pathname === "/" && !hasSeenOnboarding());
  }, [pathname]);

  const handleComplete = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ONBOARDING_SEEN_KEY, "1");
    }
    setShowOverlay(false);
  };

  return (
    <>
      {children}
      {showOverlay && <OnboardingOverlay onComplete={handleComplete} />}
    </>
  );
}

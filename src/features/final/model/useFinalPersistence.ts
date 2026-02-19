"use client";

import { useEffect } from "react";
import { saveFinalState, type FinalStoredState } from "@/lib/storage/finalStorage";

type UseFinalPersistenceParams = {
  isHydrated: boolean;
  state: FinalStoredState;
};

export default function useFinalPersistence({ isHydrated, state }: UseFinalPersistenceParams): void {
  useEffect(() => {
    if (!isHydrated) return;
    saveFinalState(state);
  }, [isHydrated, state]);
}

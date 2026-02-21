import type { Page } from "@playwright/test";

export const STORAGE_PREFIX = "tvgame:v1";
export const PLAYERS_KEY = `${STORAGE_PREFIX}:players`;
export const ROUND_KEY = (roundId: string) => `${STORAGE_PREFIX}:round:${roundId}`;
export const FINAL_KEY = `${STORAGE_PREFIX}:final`;

export type StoredRoundPlayer = {
  id: string;
  name: string;
  key: string;
  score: number;
};

type SeedStoragePayload = {
  players?: StoredRoundPlayer[];
  roundById?: Record<string, unknown>;
  finalState?: unknown;
};

export async function seedStorage(page: Page, payload: SeedStoragePayload): Promise<void> {
  await page.addInitScript(
    ({ players, roundById, finalState, prefix }) => {
      const seededMarkerKey = `${prefix}:__e2e_seeded_once__`;
      if (window.localStorage.getItem(seededMarkerKey) === "1") {
        return;
      }
      window.localStorage.clear();
      const playersKey = `${prefix}:players`;
      const finalKey = `${prefix}:final`;
      if (players) {
        window.localStorage.setItem(playersKey, JSON.stringify(players));
      }
      if (roundById) {
        for (const [roundId, roundState] of Object.entries(roundById)) {
          window.localStorage.setItem(`${prefix}:round:${roundId}`, JSON.stringify(roundState));
        }
      }
      if (finalState) {
        window.localStorage.setItem(finalKey, JSON.stringify(finalState));
      }
      window.localStorage.setItem(seededMarkerKey, "1");
    },
    {
      players: payload.players,
      roundById: payload.roundById,
      finalState: payload.finalState,
      prefix: STORAGE_PREFIX,
    }
  );
}

export async function readStorageJson<T>(page: Page, key: string): Promise<T | null> {
  return page.evaluate((storageKey) => {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  }, key);
}

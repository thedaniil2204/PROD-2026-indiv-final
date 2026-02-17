import type { CharacterAppearance } from "@/types/character";

export type View = "board" | "question";

export type RoundPlayer = {
  id: string;
  name: string;
  key?: string;
  characterIndex?: number;
  appearance?: CharacterAppearance;
  score: number;
};

export const INITIAL_PLAYERS: RoundPlayer[] = [
  { id: "p1", name: "Player 1", score: 0 },
  { id: "p2", name: "Player 2", score: 0 },
  { id: "p3", name: "Player 3", score: 0 },
];


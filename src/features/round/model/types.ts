import type { AvatarSource, CardCustomization, CharacterAppearance } from "@/types/character";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";

export type View = "board" | "question";

export type RoundPlayer = {
  id: string;
  name: string;
  key?: string;
  characterIndex?: number;
  appearance?: CharacterAppearance;
  score: number;
  avatarSource?: AvatarSource;
  cardCustomization?: CardCustomization;
};

export const INITIAL_PLAYERS: RoundPlayer[] = [
  { id: "p1", name: "Player 1", score: 0 },
  { id: "p2", name: "Player 2", score: 0 },
  { id: "p3", name: "Player 3", score: 0 },
];

export type SpecialRoundState = {
  specialLabel: string | null;
  specialQuestion: string | null;
  specialAnswer: string | string[] | null;
  catTargetPlayerId: string | null;
  catStake: number | null;
  auctionCurrentBid: number | null;
  auctionResponderId: string | null;
  auctionTurnPlayerId: string | null;
  auctionPassedPlayerIds: string[];
  catInBagQuestionIds: number[];
  auctionQuestionIds: number[];
};

export const INITIAL_SPECIAL_STATE: SpecialRoundState = {
  specialLabel: null,
  specialQuestion: null,
  specialAnswer: null,
  catTargetPlayerId: null,
  catStake: null,
  auctionCurrentBid: null,
  auctionResponderId: null,
  auctionTurnPlayerId: null,
  auctionPassedPlayerIds: [],
  catInBagQuestionIds: [],
  auctionQuestionIds: [],
};

export const INITIAL_RUNTIME_STATE: QuestionRuntimeState = {
  questionPhase: "idle",
  activeResponderId: null,
  failedResponderIds: [],
  remainingSeconds: null,
  chooserPlayerId: INITIAL_PLAYERS[0]?.id ?? null,
};


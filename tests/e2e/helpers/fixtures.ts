import type { StoredRoundPlayer } from "./storage";

export const seededPlayers: StoredRoundPlayer[] = [
  { id: "p1", name: "Аня", key: "a", score: 0 },
  { id: "p2", name: "Боб", key: "l", score: 0 },
  { id: "p3", name: "Кира", key: " ", score: 0 },
];

export function makeRoundState(
  roundId: "1" | "2",
  patch: Record<string, unknown> = {}
): Record<string, unknown> {
  const chooserPlayerId = roundId === "2" ? "p2" : "p1";
  return {
    roundId,
    view: "board",
    currentQuestionId: null,
    answeredCellKeys: [],
    questionPhase: "idle",
    activeResponderId: null,
    failedResponderIds: [],
    remainingSeconds: null,
    chooserPlayerId,
    specialLabel: null,
    specialQuestion: null,
    specialAnswer: null,
    catTargetPlayerId: null,
    catStake: null,
    auctionCurrentBid: null,
    auctionResponderId: null,
    auctionTurnPlayerId: null,
    auctionPassedPlayerIds: [],
    catInBagQuestionIds: [999],
    auctionQuestionIds: [998],
    ...patch,
  };
}

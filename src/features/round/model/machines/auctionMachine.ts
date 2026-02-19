import { normalizeAnswer } from "@/features/round/model/roundStateMachine";
import type { RoundPlayer } from "@/features/round/model/types";

type AuctionBidContext = {
  questionPhase: string;
  currentQuestionPoints: number;
  auctionTurnPlayerId: string | null;
  auctionResponderId: string | null;
  auctionCurrentBid: number | null;
  auctionPassedPlayerIds: string[];
  players: RoundPlayer[];
  bid: number;
  getNextAuctionTurn: (currentPlayerId: string | null, passedIds: string[]) => string | null;
};

export function reduceAuctionBid(context: AuctionBidContext) {
  if (context.questionPhase !== "auction_bidding" || !context.auctionTurnPlayerId) return null;
  const bidder = context.players.find((player) => player.id === context.auctionTurnPlayerId);
  if (!bidder || context.auctionPassedPlayerIds.includes(bidder.id)) return null;
  const minimumBid = context.auctionResponderId
    ? (context.auctionCurrentBid ?? context.currentQuestionPoints) + 1
    : context.currentQuestionPoints;
  if (!Number.isFinite(context.bid) || context.bid < minimumBid || context.bid > bidder.score) return null;

  const leader = context.players.find((player) => player.id === context.auctionResponderId);
  const isLeaderAllIn = Boolean(
    leader && context.auctionCurrentBid !== null && context.auctionCurrentBid === leader.score
  );
  if (isLeaderAllIn && context.bid !== bidder.score) return null;

  const nextTurn = context.getNextAuctionTurn(bidder.id, context.auctionPassedPlayerIds);
  return { bid: context.bid, responderId: bidder.id, nextTurn, moveToAnswering: !nextTurn || nextTurn === bidder.id };
}

type AuctionPassContext = Omit<AuctionBidContext, "bid">;

type AuctionPassResult =
  | { type: "answering_existing"; nextPassed: string[]; responderId: string }
  | { type: "answering_single"; nextPassed: string[]; responderId: string; bid: number }
  | { type: "close"; nextPassed: string[] }
  | { type: "continue"; nextPassed: string[]; nextTurn: string | null };

export function reduceAuctionPass(context: AuctionPassContext): AuctionPassResult | null {
  if (context.questionPhase !== "auction_bidding" || !context.auctionTurnPlayerId) return null;
  if (context.auctionPassedPlayerIds.includes(context.auctionTurnPlayerId)) return null;
  const nextPassed = [...context.auctionPassedPlayerIds, context.auctionTurnPlayerId];
  const remainingActiveIds = context.players.map((player) => player.id).filter((id) => !nextPassed.includes(id));
  if (
    context.auctionResponderId &&
    remainingActiveIds.length <= 1 &&
    remainingActiveIds.includes(context.auctionResponderId)
  ) {
    return { type: "answering_existing", nextPassed, responderId: context.auctionResponderId };
  }
  if (!context.auctionResponderId && remainingActiveIds.length === 1) {
    const winnerId = remainingActiveIds[0];
    if (!winnerId) return null;
    return { type: "answering_single", nextPassed, responderId: winnerId, bid: context.currentQuestionPoints };
  }
  if (!context.auctionResponderId && remainingActiveIds.length === 0) return { type: "close", nextPassed };
  const nextTurn = context.getNextAuctionTurn(context.auctionTurnPlayerId, nextPassed);
  return { type: "continue", nextPassed, nextTurn };
}

type AuctionAnswerContext = {
  questionPhase: string;
  auctionCurrentBid: number | null;
  auctionResponderId: string | null;
  activeResponderId: string | null;
  playerId: string;
  answerValue: string;
  expectedAnswer: string;
  players: RoundPlayer[];
};

export function reduceAuctionAnswer(context: AuctionAnswerContext): {
  isCorrect: boolean;
  players: RoundPlayer[];
  chooserPlayerId: string;
} | null {
  if (context.questionPhase !== "auction_answering") return null;
  if (!context.auctionCurrentBid || !context.auctionResponderId) return null;
  if (!context.activeResponderId || context.playerId !== context.activeResponderId) return null;
  const isCorrect = normalizeAnswer(context.answerValue) === normalizeAnswer(context.expectedAnswer);
  const delta = isCorrect ? context.auctionCurrentBid : -context.auctionCurrentBid;
  const players = context.players.map((player) =>
    player.id === context.playerId ? { ...player, score: player.score + delta } : player
  );
  return { isCorrect, players, chooserPlayerId: context.auctionResponderId };
}

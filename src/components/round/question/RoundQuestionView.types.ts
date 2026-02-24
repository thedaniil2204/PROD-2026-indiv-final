import type { QuestionType, RoundQuestion } from "@/types/game";

export type RoundQuestionViewProps = {
  question: RoundQuestion | null;
  players: Array<{ id: string; name: string; key: string | null }>;
  activeResponderId: string | null;
  remainingSeconds: number | null;
  answerFeedback: "correct" | "incorrect" | null;
  questionType: QuestionType;
  specialLabel: string | null;
  specialQuestion: string | null;
  specialAnswer: string | string[] | null;
  catTargetPlayerId: string | null;
  catStake: number | null;
  catStakeOptions: number[];
  auctionCurrentBid: number | null;
  auctionResponderId: string | null;
  auctionTurnPlayerId: string | null;
  auctionMinimumBid: number;
  auctionTurnPlayerMaxBid: number | null;
  onSelectCatTarget: (playerId: string) => void;
  onSelectCatStake: (stake: number) => void;
  onAuctionPlaceBid: (bid: number) => void;
  onAuctionPass: () => void;
  isWaitingBuzz: boolean;
  isAnswering: boolean;
  onBack: () => void;
  onSubmitAnswer: (value: string, playerId: string) => void;
};

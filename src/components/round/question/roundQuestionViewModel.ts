import { getPrimaryAnswer } from "@/lib/game/answerCheck";
import type { RoundQuestionViewProps } from "@/components/round/question/RoundQuestionView.types";

type ModelParams = Pick<
  RoundQuestionViewProps,
  | "question"
  | "players"
  | "activeResponderId"
  | "remainingSeconds"
  | "answerFeedback"
  | "questionType"
  | "specialQuestion"
  | "specialAnswer"
  | "isAnswering"
  | "catTargetPlayerId"
  | "catStake"
  | "auctionResponderId"
  | "auctionTurnPlayerId"
>;

function formatKey(value: string | null) {
  if (!value) return "—";
  if (value === " ") return "Пробел";
  return value.toUpperCase();
}

export function buildRoundQuestionViewModel(params: ModelParams) {
  const {
    question,
    players,
    activeResponderId,
    remainingSeconds,
    answerFeedback,
    questionType,
    specialQuestion,
    specialAnswer,
    isAnswering,
    catTargetPlayerId,
    catStake,
    auctionResponderId,
    auctionTurnPlayerId,
  } = params;

  const activePlayerId = activeResponderId ?? "";
  const activeResponderName =
    players.find((player) => player.id === activeResponderId)?.name ?? null;
  const displaySeconds = remainingSeconds ?? 30;
  const minutes = Math.floor(displaySeconds / 60);
  const seconds = displaySeconds % 60;
  const timerText = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const playersHotkeysText = players.map((player) => `${player.name}: ${formatKey(player.key)}`).join("  |  ");
  const displayedQuestion = specialQuestion ?? question?.question ?? "Вопрос не найден";

  const isCatFlow = questionType === "cat_in_bag";
  const isAuctionFlow = questionType === "auction";
  const isSpecialFlow = isCatFlow || isAuctionFlow;
  const isCatTargetSelection = isCatFlow && !catTargetPlayerId;
  const isCatStakeSelection = isCatFlow && !!catTargetPlayerId && !catStake;
  const isAuctionBidding = isAuctionFlow && !isAnswering && !!auctionTurnPlayerId;
  const isAuctionUnavailable = isAuctionFlow && !isAnswering && !auctionTurnPlayerId && !auctionResponderId;

  const auctionTurnPlayerName =
    players.find((player) => player.id === auctionTurnPlayerId)?.name ?? "—";
  const auctionResponderName =
    players.find((player) => player.id === auctionResponderId)?.name ?? "—";

  const isCorrectFeedback = answerFeedback === "correct";
  const isIncorrectFeedback = answerFeedback === "incorrect";
  const timerBorderClass = isCorrectFeedback
    ? "border-[#00e676]"
    : isIncorrectFeedback
      ? "border-[#ff1f1f]"
      : "border-[#d8c7ff]";
  const timerAriaLabel = isCorrectFeedback
    ? "Совершенно верно"
    : isIncorrectFeedback
      ? "Не в этот раз"
      : "Таймер ответа";
  const feedbackLabel = isCorrectFeedback ? "Совершенно верно" : isIncorrectFeedback ? "Не в этот раз" : null;
  const specialIconSrc = isAuctionFlow ? "/auction-icon.svg" : "/cat-in-bag-icon.svg";
  const rawAnswer = specialAnswer ?? question?.answer ?? null;
  const devCorrectAnswer = rawAnswer != null ? getPrimaryAnswer(rawAnswer) : null;

  return {
    activePlayerId,
    activeResponderName,
    timerText,
    playersHotkeysText,
    displayedQuestion,
    isAuctionFlow,
    isSpecialFlow,
    isCatTargetSelection,
    isCatStakeSelection,
    isAuctionBidding,
    isAuctionUnavailable,
    auctionTurnPlayerName,
    auctionResponderName,
    isCorrectFeedback,
    isIncorrectFeedback,
    timerBorderClass,
    timerAriaLabel,
    feedbackLabel,
    specialIconSrc,
    devCorrectAnswer,
  };
}

import React, { useState } from "react";
import LeftInfoPanel from "@/components/round/question/LeftInfoPanel";
import TimerCircle from "@/components/round/question/TimerCircle";
import RightActionPanel from "@/components/round/question/RightActionPanel";
import type { RoundQuestionViewProps } from "@/components/round/question/RoundQuestionView.types";
import { useDevMode } from "@/features/dev/model/DevModeProvider";

const BACK_BUTTON_CLASS = [
  "px-6 py-3 rounded-xl border-2 border-(--color-border)",
  "bg-(--color-background-dark) hover:border-(--color-accent) hover:bg-(--color-accent)/20",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent) transition-colors",
].join(" ");

export default function RoundQuestionView({
  question,
  players,
  activeResponderId,
  remainingSeconds,
  answerFeedback,
  questionType,
  specialLabel,
  specialQuestion,
  specialAnswer,
  catTargetPlayerId,
  catStake,
  catStakeOptions,
  auctionCurrentBid,
  auctionResponderId,
  auctionTurnPlayerId,
  auctionMinimumBid,
  auctionTurnPlayerMaxBid,
  onSelectCatTarget,
  onSelectCatStake,
  onAuctionPlaceBid,
  onAuctionPass,
  isWaitingBuzz,
  isAnswering,
  onBack,
  onSubmitAnswer,
}: RoundQuestionViewProps) {
  const [answerInput, setAnswerInput] = useState("");
  const { isDevMode } = useDevMode();
  const activePlayerId = activeResponderId ?? "";

  const formatKey = (value: string | null) => {
    if (!value) return "—";
    if (value === " ") return "Пробел";
    return value.toUpperCase();
  };

  const handleSubmit = () => {
    if (!activePlayerId) return;
    onSubmitAnswer(answerInput, activePlayerId);
    setAnswerInput("");
  };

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
    ? "Ответ верный"
    : isIncorrectFeedback
      ? "Ответ неверный"
      : "Таймер ответа";
  const specialIconSrc = isAuctionFlow ? "/auction-icon.svg" : "/cat-in-bag-icon.svg";
  const devCorrectAnswer = specialAnswer ?? question?.answer ?? null;

  return (
    <main
      className="flex-1 min-w-0 flex flex-col overflow-hidden rounded-xl border-2 border-(--color-border)"
      style={{
        padding: "12px",
        backgroundColor: "var(--color-background-dark)",
        borderStyle: "solid",
      }}
    >
      <div className="flex flex-col items-center gap-3 flex-1 min-h-0">
        <div className="w-full max-w-[1180px] rounded-2xl  px-3 py-3">
          <div className="flex flex-wrap items-center justify-center gap-10">
            <LeftInfoPanel
              specialLabel={specialLabel}
              activeResponderName={activeResponderName}
              playersHotkeysText={playersHotkeysText}
              question={question}
            />

            <TimerCircle
              isSpecialFlow={isSpecialFlow}
              isAuctionFlow={isAuctionFlow}
              specialIconSrc={specialIconSrc}
              timerAriaLabel={timerAriaLabel}
              timerBorderClass={timerBorderClass}
              isCorrectFeedback={isCorrectFeedback}
              isIncorrectFeedback={isIncorrectFeedback}
              timerText={timerText}
            />

            <RightActionPanel
              players={players}
              isCatTargetSelection={isCatTargetSelection}
              isCatStakeSelection={isCatStakeSelection}
              isAuctionBidding={isAuctionBidding}
              isAuctionUnavailable={isAuctionUnavailable}
              isWaitingBuzz={isWaitingBuzz}
              isAuctionFlow={isAuctionFlow}
              isAnswering={isAnswering}
              catStakeOptions={catStakeOptions}
              specialLabel={specialLabel}
              auctionTurnPlayerName={auctionTurnPlayerName}
              auctionCurrentBid={auctionCurrentBid}
              auctionMinimumBid={auctionMinimumBid}
              auctionTurnPlayerMaxBid={auctionTurnPlayerMaxBid}
              auctionResponderId={auctionResponderId}
              auctionResponderName={auctionResponderName}
              onSelectCatTarget={onSelectCatTarget}
              onSelectCatStake={onSelectCatStake}
              onAuctionPlaceBid={onAuctionPlaceBid}
              onAuctionPass={onAuctionPass}
            />
          </div>
        </div>

        <p
          className="w-full max-w-[900px] text-center text-white rounded-2xl px-5 py-3 bg-(--color-background-light)"
          style={{ fontSize: "var(--font-size-h5)" }}
        >
          {displayedQuestion}
        </p>

        <div className="w-full max-w-[760px] flex flex-wrap items-center justify-center gap-3">
          <input
            type="text"
            value={answerInput}
            onChange={(event) => setAnswerInput(event.target.value)}
            placeholder="Введите ответ"
            className="w-[520px] max-w-full px-4 py-2 rounded-xl border-2 border-(--color-border) bg-(--color-background-light) text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-(--color-accent)"
            style={{ fontSize: "var(--font-size-h7)" }}
            disabled={!question || !isAnswering || !activePlayerId}
          />
          <button
            type="button"
            onClick={handleSubmit}
            className={BACK_BUTTON_CLASS}
            style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}
            disabled={!question || !activePlayerId || !isAnswering}
          >
            Проверить
          </button>
        </div>
        {isDevMode && devCorrectAnswer ? (
          <p className="rounded-lg border border-(--color-accent) bg-(--color-background-light) px-3 py-1 text-white/90">
            Правильный ответ: {devCorrectAnswer}
          </p>
        ) : null}

        <button
          type="button"
          onClick={onBack}
          className={BACK_BUTTON_CLASS}
          style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}
        >
          Назад к табло
        </button>
      </div>
    </main>
  );
}

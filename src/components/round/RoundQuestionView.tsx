import React, { useState } from "react";
import LeftInfoPanel from "@/components/round/question/LeftInfoPanel";
import TimerCircle from "@/components/round/question/TimerCircle";
import RightActionPanel from "@/components/round/question/RightActionPanel";
import RoundQuestionActionButton from "@/components/round/question/RoundQuestionActionButton";
import RoundQuestionAnswerForm from "@/components/round/question/RoundQuestionAnswerForm";
import type { RoundQuestionViewProps } from "@/components/round/question/RoundQuestionView.types";
import { buildRoundQuestionViewModel } from "@/components/round/question/roundQuestionViewModel";
import { useDevMode } from "@/features/dev/model/DevModeProvider";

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
  chooserPlayerId,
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
  const viewModel = buildRoundQuestionViewModel({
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
  });
  const { activePlayerId } = viewModel;

  const handleSubmit = () => {
    if (!activePlayerId) return;
    onSubmitAnswer(answerInput, activePlayerId);
    setAnswerInput("");
  };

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
              activeResponderName={viewModel.activeResponderName}
              playersHotkeysText={viewModel.playersHotkeysText}
              question={question}
            />

            <TimerCircle
              isSpecialFlow={viewModel.isSpecialFlow}
              isAuctionFlow={viewModel.isAuctionFlow}
              specialIconSrc={viewModel.specialIconSrc}
              timerAriaLabel={viewModel.timerAriaLabel}
              timerBorderClass={viewModel.timerBorderClass}
              isCorrectFeedback={viewModel.isCorrectFeedback}
              isIncorrectFeedback={viewModel.isIncorrectFeedback}
              timerText={viewModel.timerText}
            />

            <RightActionPanel
              players={players}
              chooserPlayerId={chooserPlayerId}
              isCatTargetSelection={viewModel.isCatTargetSelection}
              isCatStakeSelection={viewModel.isCatStakeSelection}
              isAuctionBidding={viewModel.isAuctionBidding}
              isAuctionUnavailable={viewModel.isAuctionUnavailable}
              isWaitingBuzz={isWaitingBuzz}
              isAuctionFlow={viewModel.isAuctionFlow}
              catStakeOptions={catStakeOptions}
              specialLabel={specialLabel}
              auctionTurnPlayerName={viewModel.auctionTurnPlayerName}
              auctionCurrentBid={auctionCurrentBid}
              auctionMinimumBid={auctionMinimumBid}
              auctionTurnPlayerMaxBid={auctionTurnPlayerMaxBid}
              auctionResponderId={auctionResponderId}
              auctionResponderName={viewModel.auctionResponderName}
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
          {viewModel.displayedQuestion}
        </p>

        <RoundQuestionAnswerForm
          answerInput={answerInput}
          onAnswerInputChange={setAnswerInput}
          onSubmit={handleSubmit}
          isDisabled={!question || !isAnswering || !activePlayerId}
        />
        {isDevMode && viewModel.devCorrectAnswer ? (
          <p className="rounded-lg border border-(--color-accent) bg-(--color-background-light) px-3 py-1 text-white/90">
            Правильный ответ: {viewModel.devCorrectAnswer}
          </p>
        ) : null}

        <RoundQuestionActionButton onClick={onBack}>
          Назад к табло
        </RoundQuestionActionButton>
      </div>
    </main>
  );
}

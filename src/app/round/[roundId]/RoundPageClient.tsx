"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import RoundBoardView from "@/components/round/RoundBoardView";
import RoundQuestionView from "@/components/round/RoundQuestionView";
import RoundCompletionView from "@/components/round/RoundCompletionView";
import DevRoundPanel from "@/components/dev/DevRoundPanel";
import { useDevMode } from "@/features/dev/model/DevModeProvider";
import { toQuestionPlayers } from "../../../features/round/model/roundSelectors";
import useRoundPageModel from "../../../features/round/model/useRoundPageModel";

type RoundPageClientProps = {
  roundId: string;
};

export default function RoundPageClient({ roundId }: RoundPageClientProps) {
  const router = useRouter();
  const { isDevMode } = useDevMode();
  const {
    round,
    isRoundValid,
    view,
    currentQuestion,
    players,
    answeredCellKeys,
    handleCellClick,
    handleBackToBoard,
    handleSubmitAnswer,
    questionPhase,
    activeResponderId,
    chooserPlayerId,
    remainingSeconds,
    answerFeedback,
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
    handleSelectCatTarget,
    handleSelectCatStake,
    handleAuctionPlaceBid,
    handleAuctionPass,
    devSetPlayerScore,
    devSetView,
  } = useRoundPageModel(roundId);
  const totalQuestions = round.topics.reduce((sum, topic) => sum + topic.questions.length, 0);
  const isRoundComplete = answeredCellKeys.length >= totalQuestions;

  const questionTypeTitle =
    view === "question" && currentQuestion
      ? currentQuestion.type === "cat_in_bag"
        ? "Кот в мешке"
        : currentQuestion.type === "auction"
          ? "Аукцион"
          : "Обычный вопрос"
      : null;

  const navbarFeedback =
    view === "question" && answerFeedback
      ? answerFeedback === "correct"
        ? { message: "Совершенно верно", color: "#00e676" }
        : { message: "Не в этот раз", color: "#ff1f1f" }
      : null;

  const navbarTitle =
    navbarFeedback?.message ?? questionTypeTitle ?? `РАУНД ${roundId}`;
  const navbarTitleColor = navbarFeedback?.color;

  if (!isRoundValid) {
    return <div>Ошибка: данные раунда невалидны</div>;
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center"
      style={{ backgroundColor: "var(--color-page-background)" }}
    >
      <Navbar
        title={navbarTitle}
        leftLabel="Твоя игра"
        showRightIcons
        titleColor={navbarTitleColor}
      />
      <div
        className="flex-1 w-full flex gap-4 min-h-0 overflow-hidden"
        style={{
          maxWidth: "var(--content-max-width)",
          marginTop: "var(--content-margin)",
          marginBottom: "var(--content-margin)",
          marginLeft: "var(--content-margin)",
          marginRight: "var(--content-margin)",
          paddingLeft: 0,
          paddingRight: 0,
        }}
      >
        {view === "board" && (
          isRoundComplete ? (
            <RoundCompletionView
              roundId={roundId}
              players={players}
              onContinue={() => router.push(roundId === "1" ? "/round/2/" : "/final/")}
            />
          ) : (
            <RoundBoardView
              topics={round.topics}
              answeredCellKeys={answeredCellKeys}
              onCellClick={handleCellClick}
              chooserPlayerId={chooserPlayerId}
              isDevMode={isDevMode}
              players={players}
            />
          )
        )}
        {view === "question" && (
          <RoundQuestionView
            question={currentQuestion}
            players={toQuestionPlayers(players)}
            activeResponderId={activeResponderId}
            remainingSeconds={remainingSeconds}
            answerFeedback={answerFeedback}
            questionType={currentQuestion?.type ?? "regular"}
            specialLabel={specialLabel}
            specialQuestion={specialQuestion}
            specialAnswer={specialAnswer}
            chooserPlayerId={chooserPlayerId}
            catTargetPlayerId={catTargetPlayerId}
            catStake={catStake}
            catStakeOptions={catStakeOptions}
            auctionCurrentBid={auctionCurrentBid}
            auctionResponderId={auctionResponderId}
            auctionTurnPlayerId={auctionTurnPlayerId}
            auctionMinimumBid={auctionMinimumBid}
            auctionTurnPlayerMaxBid={auctionTurnPlayerMaxBid}
            onSelectCatTarget={handleSelectCatTarget}
            onSelectCatStake={handleSelectCatStake}
            onAuctionPlaceBid={handleAuctionPlaceBid}
            onAuctionPass={handleAuctionPass}
            isWaitingBuzz={questionPhase === "waiting_buzz"}
            isAnswering={
              questionPhase === "answering" ||
              questionPhase === "cat_answering" ||
              questionPhase === "auction_answering"
            }
            onBack={handleBackToBoard}
            onSubmitAnswer={handleSubmitAnswer}
          />
        )}
      </div>
      {isDevMode ? (
        <DevRoundPanel
          players={players}
          onSetPlayerScore={devSetPlayerScore}
          onSetView={devSetView}
        />
      ) : null}
    </div>
  );
}

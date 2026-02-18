"use client";

import React from "react";
import Navbar from "@/components/ui/Navbar";
import RoundBoardView from "@/components/round/RoundBoardView";
import RoundQuestionView from "@/components/round/RoundQuestionView";
import { toQuestionPlayers } from "../../../features/round/model/roundSelectors";
import useRoundPageModel from "../../../features/round/model/useRoundPageModel";

type RoundPageClientProps = {
  roundId: string;
};

export default function RoundPageClient({ roundId }: RoundPageClientProps) {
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
  } = useRoundPageModel(roundId);

  if (!isRoundValid) {
    return <div>Ошибка: данные раунда невалидны</div>;
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center"
      style={{ backgroundColor: "var(--color-background-light)" }}
    >
      <Navbar
        title={`РАУНД ${roundId}`}
        leftLabel="Твоя игра"
        showRightIcons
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
          <RoundBoardView
            topics={round.topics}
            answeredCellKeys={answeredCellKeys}
            onCellClick={handleCellClick}
            chooserPlayerId={chooserPlayerId}
            players={players}
          />
        )}
        {view === "question" && (
          <RoundQuestionView
            question={currentQuestion}
            players={toQuestionPlayers(players)}
            activeResponderId={activeResponderId}
            remainingSeconds={remainingSeconds}
            answerFeedback={answerFeedback}
            isWaitingBuzz={questionPhase === "waiting_buzz"}
            isAnswering={questionPhase === "answering"}
            onBack={handleBackToBoard}
            onSubmitAnswer={handleSubmitAnswer}
          />
        )}
      </div>
    </div>
  );
}

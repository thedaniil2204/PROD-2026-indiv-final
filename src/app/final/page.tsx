"use client";

import Navbar from "@/components/ui/Navbar";
import FinalAnswerReadyView from "@/components/final/FinalAnswerReadyView";
import FinalQuestionView from "@/components/final/FinalQuestionView";
import FinalResultView from "@/components/final/FinalResultView";
import FinalRevealView from "@/components/final/FinalRevealView";
import FinalStakeIntroView from "@/components/final/FinalStakeIntroView";
import FinalStakeTurnView from "@/components/final/FinalStakeTurnView";
import useFinalPageModel from "@/features/final/model/useFinalPageModel";
import { useDevMode } from "@/features/dev/model/DevModeProvider";
import DevFinalPanel from "@/components/dev/DevFinalPanel";

export default function FinalPage() {
  const model = useFinalPageModel();
  const { isDevMode } = useDevMode();

  if (!model.isHydrated) {
    return <div className="min-h-screen" style={{ backgroundColor: "var(--color-page-background)" }} />;
  }

  const finalNavbarTitleByPhase: Record<string, string> = {
    stake_intro: "Финал — Секретные ставки",
    stake_turn: "Финал — Вопрос ставки",
    answer_ready: "Финал — Готовность к ответу",
    answering: "Финал — Вопрос",
    reveal: "Финал — Ответы",
    result: "Финал — Победитель",
  };
  const navbarTitle = finalNavbarTitleByPhase[model.phase] ?? "Финал";

  return (
    <div className="min-h-screen flex flex-col items-center" style={{ backgroundColor: "var(--color-page-background)" }}>
      <Navbar title={navbarTitle} leftLabel="Твоя игра" showRightIcons />
      <main
        className="w-full rounded-xl border-2 border-(--color-border)"
        style={{
          maxWidth: "var(--content-max-width)",
          minHeight: "var(--content-min-height)",
          marginTop: "var(--content-margin)",
          marginBottom: "var(--content-margin)",
          padding: "var(--content-margin)",
          backgroundColor: "var(--color-background-dark)",
          borderStyle: "solid",
        }}
      >
        {!model.hasFinalists ? (
          <p className="text-center text-white/85">Нет игроков с положительным счетом. Игра завершена.</p>
        ) : model.phase === "stake_intro" ? (
          <FinalStakeIntroView
            topic={model.questionTopic}
            participants={model.participants}
            onStart={model.startStakeStage}
          />
        ) : model.phase === "stake_turn" ? (
          <FinalStakeTurnView
            player={model.currentStakePlayer}
            stakeInput={model.stakeInput}
            onStakeInputChange={model.setStakeInput}
            onConfirm={model.confirmStake}
          />
        ) : model.phase === "answer_ready" ? (
          <FinalAnswerReadyView player={model.currentAnswerPlayer} onReady={model.startAnswerTurn} />
        ) : model.phase === "answering" ? (
          <FinalQuestionView
            player={model.currentAnswerPlayer}
            topic={model.questionTopic}
            questionText={model.questionText}
            remainingSeconds={model.remainingSeconds}
            answerInput={model.answerInput}
            onAnswerInputChange={model.setAnswerInput}
            onSubmit={model.submitCurrentAnswer}
            devCorrectAnswer={isDevMode ? model.correctAnswer : undefined}
          />
        ) : model.phase === "reveal" ? (
          <FinalRevealView
            participants={model.participants}
            correctAnswer={model.correctAnswer}
            onContinue={model.openResult}
          />
        ) : (
          <FinalResultView winner={model.winner} allPlayers={model.allPlayers} onRestart={model.restartGame} />
        )}
      </main>
      {isDevMode ? (
        <DevFinalPanel
          participants={model.participants}
          onSetParticipantScore={model.devSetParticipantScore}
          onSetPhase={model.devSetPhase}
        />
      ) : null}
    </div>
  );
}

import React, { useState } from "react";
import Image from "next/image";
import type { QuestionType, RoundQuestion } from "@/types/game";

const BACK_BUTTON_CLASS = [
  "px-6 py-3 rounded-xl border-2 border-(--color-border)",
  "bg-(--color-background-dark) hover:border-(--color-accent) hover:bg-(--color-accent)/20",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent) transition-colors",
].join(" ");

type RoundQuestionViewProps = {
  question: RoundQuestion | null;
  players: Array<{ id: string; name: string; key: string | null }>;
  activeResponderId: string | null;
  remainingSeconds: number | null;
  answerFeedback: "correct" | "incorrect" | null;
  questionType: QuestionType;
  specialLabel: string | null;
  specialQuestion: string | null;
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

export default function RoundQuestionView({
  question,
  players,
  activeResponderId,
  remainingSeconds,
  answerFeedback,
  questionType,
  specialLabel,
  specialQuestion,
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
  const [auctionBidInput, setAuctionBidInput] = useState("");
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
            <section className="w-[350px] max-w-full rounded-2xl px-4 py-3 bg-(--color-background-light) text-white/85 h-[190px] flex flex-col justify-center">
              {specialLabel && (
                <p style={{ fontSize: "var(--font-size-h7)" }}>
                  Спецрежим: <span className="text-white font-medium">{specialLabel}</span>
                </p>
              )}
              <p style={{ fontSize: "var(--font-size-h7)" }}>
                Отвечает: <span className="text-white font-medium">{activeResponderName ?? "еще не выбран"}</span>
              </p>
              <p style={{ fontSize: "var(--font-size-h7)" }}>
                Клавиши: <span className="text-white font-medium">{playersHotkeysText}</span>
              </p>
              {question && (
                <p className="text-white/75" style={{ fontSize: "var(--font-size-h7)" }}>
                  Тема #{question.topicId}, {question.points} очков
                </p>
              )}
            </section>

            {isSpecialFlow ? (
              <div
                className="w-[248px] h-[248px] rounded-full flex items-center justify-center bg-[#ccb8e8] shadow-[0_0_0_14px_rgba(9,0,40,0.7)]"
                aria-label={isAuctionFlow ? "Аукцион" : "Кот в мешке"}
              >
                <Image
                  src={specialIconSrc}
                  alt=""
                  width={132}
                  height={132}
                  className="object-contain"
                  style={{ width: 500, height: 500 }}
                />
              </div>
            ) : (
              <div
                className={`w-[248px] h-[248px] rounded-full border-12 ${timerBorderClass} flex items-center justify-center bg-[#080128]/90 shadow-[0_0_0_14px_rgba(9,0,40,0.7)]`}
                aria-label={timerAriaLabel}
              >
                {isCorrectFeedback ? (
                  <svg width="132" height="132" viewBox="0 0 132 132" fill="none" aria-hidden>
                    <path
                      d="M28 70 L54 96 L104 42"
                      stroke="#00e676"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : isIncorrectFeedback ? (
                  <svg width="132" height="132" viewBox="0 0 132 132" fill="none" aria-hidden>
                    <path d="M34 34 L98 98" stroke="#ff1f1f" strokeWidth="8" strokeLinecap="round" />
                    <path d="M98 34 L34 98" stroke="#ff1f1f" strokeWidth="8" strokeLinecap="round" />
                  </svg>
                ) : (
                  <span className="text-white/90 tracking-wide" style={{ fontSize: "var(--font-size-h3)" }}>
                    {timerText}
                  </span>
                )}
              </div>
            )}

            <div
              className={[
                "w-[350px] max-w-full rounded-2xl px-4 py-3 bg-(--color-background-light)",
                "text-white/90 h-[190px] flex items-center justify-center text-center",
                isAuctionUnavailable ? "border-2 border-[#ff1f1f]" : "",
              ].join(" ")}
            >
              {isCatTargetSelection ? (
                <div className="w-full flex flex-col gap-2">
                  <p style={{ fontSize: "var(--font-size-h7)" }}>Кому передать Кота в мешке?</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {players.map((player) => (
                      <button
                        key={player.id}
                        type="button"
                        onClick={() => onSelectCatTarget(player.id)}
                        className="px-3 py-1 rounded-lg border border-(--color-border) hover:border-(--color-accent)"
                      >
                        {player.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : isCatStakeSelection ? (
                <div className="w-full flex flex-col gap-2">
                  <p style={{ fontSize: "var(--font-size-h7)" }}>
                    Тема кота: <span className="text-white">{specialLabel ?? "—"}</span>
                  </p>
                  <p style={{ fontSize: "var(--font-size-h7)" }}>Выберите ставку:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {catStakeOptions.map((stake) => (
                      <button
                        key={stake}
                        type="button"
                        onClick={() => onSelectCatStake(stake)}
                        className="px-3 py-1 rounded-lg border border-(--color-border) hover:border-(--color-accent)"
                      >
                        {stake}
                      </button>
                    ))}
                  </div>
                </div>
              ) : isAuctionBidding ? (
                <div className="w-full flex flex-col gap-2">
                  <p style={{ fontSize: "var(--font-size-h7)" }}>
                    Ход: <span className="text-white">{auctionTurnPlayerName}</span>
                  </p>
                  <p style={{ fontSize: "var(--font-size-h7)" }}>
                    Текущая ставка: <span className="text-white">{auctionCurrentBid ?? auctionMinimumBid}</span>
                  </p>
                  <p style={{ fontSize: "var(--font-size-h7)" }}>
                    Лидер торгов: <span className="text-white">{auctionResponderName}</span>
                  </p>
                  <input
                    type="number"
                    value={auctionBidInput}
                    onChange={(event) => setAuctionBidInput(event.target.value)}
                    min={auctionMinimumBid}
                    max={auctionTurnPlayerMaxBid ?? undefined}
                    placeholder="Ставка"
                    className="w-full px-3 py-1.5 rounded-lg border border-(--color-border) bg-(--color-background-dark) text-white"
                  />
                  <div className="flex gap-2 justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        const bidValue = Number(auctionBidInput);
                        if (!Number.isFinite(bidValue)) return;
                        onAuctionPlaceBid(bidValue);
                        setAuctionBidInput("");
                      }}
                      className="px-3 py-1 rounded-lg border border-(--color-border) hover:border-(--color-accent)"
                    >
                      Сделать ставку
                    </button>
                    <button
                      type="button"
                      onClick={onAuctionPass}
                      className="px-3 py-1 rounded-lg border border-(--color-border) hover:border-(--color-accent)"
                    >
                      Пас
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: "var(--font-size-h6)" }}>
                  {isWaitingBuzz
                    ? "Для ответа нажмите свою клавишу"
                    : isAuctionUnavailable
                      ? "Аукцион недоступен: ни у кого нет минимальной ставки. Вопрос закрывается."
                    : isAuctionFlow && auctionResponderId
                      ? `Отвечает победитель аукциона: ${auctionResponderName}`
                      : "Введите ответ в поле ниже и нажмите Проверить"}
                </p>
              )}
            </div>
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

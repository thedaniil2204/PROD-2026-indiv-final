import Image from "next/image";

type TimerCircleProps = {
  isSpecialFlow: boolean;
  isAuctionFlow: boolean;
  specialIconSrc: string;
  timerAriaLabel: string;
  timerBorderClass: string;
  isCorrectFeedback: boolean;
  isIncorrectFeedback: boolean;
  timerText: string;
};

export default function TimerCircle({
  isSpecialFlow,
  isAuctionFlow,
  specialIconSrc,
  timerAriaLabel,
  timerBorderClass,
  isCorrectFeedback,
  isIncorrectFeedback,
  timerText,
}: TimerCircleProps) {
  if (isSpecialFlow) {
    return (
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
    );
  }

  return (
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
  );
}

import { useState } from "react";

type QuestionPlayer = { id: string; name: string; key: string | null };

type RightActionPanelProps = {
  players: QuestionPlayer[];
  /** Игрок, выбравший кота — исключается из списка «кому передать». */
  chooserPlayerId: string | null;
  isCatTargetSelection: boolean;
  isCatStakeSelection: boolean;
  isAuctionBidding: boolean;
  isAuctionUnavailable: boolean;
  isWaitingBuzz: boolean;
  isAuctionFlow: boolean;
  catStakeOptions: number[];
  specialLabel: string | null;
  auctionTurnPlayerName: string;
  auctionCurrentBid: number | null;
  auctionMinimumBid: number;
  auctionTurnPlayerMaxBid: number | null;
  auctionResponderId: string | null;
  auctionResponderName: string;
  onSelectCatTarget: (playerId: string) => void;
  onSelectCatStake: (stake: number) => void;
  onAuctionPlaceBid: (bid: number) => void;
  onAuctionPass: () => void;
};

export default function RightActionPanel({
  players,
  chooserPlayerId,
  isCatTargetSelection,
  isCatStakeSelection,
  isAuctionBidding,
  isAuctionUnavailable,
  isWaitingBuzz,
  isAuctionFlow,
  catStakeOptions,
  specialLabel,
  auctionTurnPlayerName,
  auctionCurrentBid,
  auctionMinimumBid,
  auctionTurnPlayerMaxBid,
  auctionResponderId,
  auctionResponderName,
  onSelectCatTarget,
  onSelectCatStake,
  onAuctionPlaceBid,
  onAuctionPass,
}: RightActionPanelProps) {
  const [auctionBidInput, setAuctionBidInput] = useState("");

  return (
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
            {players
              .filter((player) => player.id !== chooserPlayerId)
              .map((player) => (
              <button
                key={player.id}
                type="button"
                onClick={() => onSelectCatTarget(player.id)}
                className="px-3 py-1 rounded-lg border border-(--color-border) hover:border-(--color-accent) hover:bg-(--color-accent)/20"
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
                className="px-3 py-1 rounded-lg border border-(--color-border) hover:border-(--color-accent) hover:bg-(--color-accent)/20"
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
              className="px-3 py-1 rounded-lg border border-(--color-border) hover:border-(--color-accent) hover:bg-(--color-accent)/20"
            >
              Сделать ставку
            </button>
            <button
              type="button"
              onClick={onAuctionPass}
              className="px-3 py-1 rounded-lg border border-(--color-border) hover:border-(--color-accent) hover:bg-(--color-accent)/20"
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
  );
}
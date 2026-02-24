import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalAnswerReadyViewProps = {
  player: FinalParticipant | null;
  onReady: () => void;
};

export default function FinalAnswerReadyView({ player, onReady }: FinalAnswerReadyViewProps) {
  if (!player) return null;
  return (
    <section className="w-full max-w-4xl mx-auto px-2 py-2 flex flex-col items-center">
      <h1 className="text-(--color-text) text-center" style={{ fontSize: "var(--font-size-h3)" }}>На вопрос отвечает:</h1>
      <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full mt-10">
        <FinalPlayerTile name={player.name} score={player.score} avatarSource={player.avatarSource} cardCustomization={player.cardCustomization} avatarSize={200} />
        <div className="rounded-xl bg-(--color-background-light) p-4 text-white/90 flex flex-col gap-3 justify-between max-w-xl w-full">
          <p>Позовите отвечающего игрока и попросите остальных отвернуться.</p>
          <p>После нажатия кнопки откроется вопрос и запустится таймер на 60 секунд.</p>
          <button
            type="button"
            onClick={onReady}
            className="self-center px-8 py-2 rounded-xl border-2 border-(--color-border) hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors btn-hover-scale"
          >
            Готов
          </button>
        </div>
      </div>
    </section>
  );
}

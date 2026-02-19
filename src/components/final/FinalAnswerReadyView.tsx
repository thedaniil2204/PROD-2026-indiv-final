import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalAnswerReadyViewProps = {
  player: FinalParticipant | null;
  onReady: () => void;
};

export default function FinalAnswerReadyView({ player, onReady }: FinalAnswerReadyViewProps) {
  if (!player) return null;
  return (
    <section className="w-full max-w-4xl mx-auto px-2 py-2">
      <h2 className="text-center text-white mb-4">Следующий отвечает</h2>
      <div className="grid gap-4 items-start md:grid-cols-[280px,1fr]">
        <FinalPlayerTile name={player.name} score={player.score} appearance={player.appearance} />
        <div className="rounded-xl bg-(--color-background-light) p-4 text-white/90 flex flex-col justify-between max-w-xl w-full">
          <p>Позовите следующего игрока и попросите остальных отвернуться.</p>
          <p>После нажатия кнопки откроется вопрос и запустится таймер на 60 секунд.</p>
          <button
            type="button"
            onClick={onReady}
            className="self-center px-8 py-2 rounded-xl border-2 border-(--color-border) hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors"
          >
            Готов
          </button>
        </div>
      </div>
    </section>
  );
}

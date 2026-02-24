import type { StoredRoundPlayer } from "@/lib/storage/gameStorage";
import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalResultViewProps = {
  winner: FinalParticipant | null;
  allPlayers: StoredRoundPlayer[];
  onRestart: () => void;
};

export default function FinalResultView({ winner, allPlayers, onRestart }: FinalResultViewProps) {
  const sorted = [...allPlayers].sort((a, b) => b.score - a.score);
  const others = winner ? sorted.filter((p) => p.id !== winner.id) : sorted;
  return (
    <section className="w-full max-w-6xl mx-auto px-2 py-2 flex flex-col items-center">
      <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-center justify-center">
        {winner ? (
          <div className="flex flex-col items-center gap-3 w-full max-w-[380px]">
            <p className="w-full rounded-xl bg-(--color-background-light) border border-(--color-border) px-5 py-2.5 text-center text-white/95 font-medium">
              Победитель
            </p>
            <FinalPlayerTile
              name={winner.name}
              score={winner.finalScore}
              avatarSource={winner.avatarSource}
            cardCustomization={winner.cardCustomization}
              avatarSize={300}
              maxWidth={380}
            />
          </div>
        ) : (
          <p className="rounded-xl bg-(--color-background-light) px-4 py-3 text-white/80">Победитель не определен</p>
        )}
        <div className="rounded-xl bg-(--color-background-light) border-2 border-(--color-border) p-6 flex flex-col gap-6 w-full min-w-[400px] max-w-[520px]">
          {others.map((player) => (
            <FinalPlayerTile
              key={player.id}
              name={player.name}
              score={player.score}
              avatarSource={player.avatarSource}
            cardCustomization={player.cardCustomization}
              avatarSize={100}
              maxWidth={280}
            />
          ))}
        </div>
      </div>
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onRestart}
          className="px-10 py-2 rounded-xl border-2 border-(--color-border) text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors btn-hover-scale"
        >
          Играть снова
        </button>
      </div>
    </section>
  );
}

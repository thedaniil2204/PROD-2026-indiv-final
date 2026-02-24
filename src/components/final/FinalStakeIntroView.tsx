import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalStakeIntroViewProps = {
  topic: string;
  participants: FinalParticipant[];
  onStart: () => void;
};

export default function FinalStakeIntroView({ topic, participants, onStart }: FinalStakeIntroViewProps) {
  return (
    <section className="w-full max-w-5xl mx-auto px-2 py-2">
      <p className="mx-auto mb-4 max-w-md rounded-xl bg-(--color-background-light) px-4 py-2 text-center text-white/90">
        Тема финала: {topic}
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        {participants.map((player) => (
            <FinalPlayerTile
              key={player.id}
              name={player.name}
              score={player.score}
              avatarSource={player.avatarSource}
              cardCustomization={player.cardCustomization}
              avatarSize={216}
              maxWidth={280}
            />
          ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <p className="rounded-xl bg-(--color-background-light) px-4 py-2 text-white/80">
          Пока игрок делает ставку, остальные должны отвернуться.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="px-6 py-2 rounded-xl border-2 border-(--color-border) text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors btn-hover-scale"
        >
          Далее
        </button>
      </div>
    </section>
  );
}

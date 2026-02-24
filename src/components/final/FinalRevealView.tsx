import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalRevealViewProps = {
  participants: FinalParticipant[];
  correctAnswer: string;
  onContinue: () => void;
};

export default function FinalRevealView({ participants, correctAnswer, onContinue }: FinalRevealViewProps) {
  return (
    <section className="w-full max-w-6xl mx-auto px-2 py-2 flex flex-col items-center">
      <div className="flex flex-wrap gap-6 items-start justify-center w-full">
        {participants.map((player) => (
          <div key={player.id} className="flex flex-col items-center gap-2">
            <FinalPlayerTile
              name={player.name}
              score={player.finalScore}
              avatarSource={player.avatarSource}
              cardCustomization={player.cardCustomization}
              borderColor={player.isCorrect ? "#00d084" : "#ff3b5c"}
              footerText={`${player.isCorrect ? "+" : "-"} ставка ${player.stake ?? 0}$`}
              avatarSize={200}
              maxWidth={280}
            />
            <p className="w-fit rounded-lg border border-(--color-border) bg-(--color-background-light) px-3 py-1.5 text-center text-white/90 text-sm">
              {player.name}: {player.answer || "Ответ не дан"}
            </p>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-xl rounded-xl bg-(--color-background-light) px-4 py-2 text-center text-white">
        Правильный ответ: {correctAnswer}
      </p>
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onContinue}
          className="px-8 py-2 rounded-xl border-2 border-(--color-border) text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors btn-hover-scale"
        >
          Показать победителя
        </button>
      </div>
    </section>
  );
}

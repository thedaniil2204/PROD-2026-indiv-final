import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalRevealViewProps = {
  participants: FinalParticipant[];
  correctAnswer: string;
  onContinue: () => void;
};

export default function FinalRevealView({ participants, correctAnswer, onContinue }: FinalRevealViewProps) {
  return (
    <section className="w-full max-w-6xl mx-auto px-2 py-2">
      <h2 className="text-center text-white mb-4">Итоги финального вопроса</h2>
      <div className="grid gap-4 justify-items-center md:grid-cols-3">
        {participants.map((player) => (
          <FinalPlayerTile
            key={player.id}
            name={player.name}
            score={player.finalScore}
            appearance={player.appearance}
            borderColor={player.isCorrect ? "#00d084" : "#ff3b5c"}
            footerText={`${player.isCorrect ? "+" : "-"} ставка ${player.stake ?? 0}$`}
          />
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {participants.map((player) => (
          <p key={player.id} className="rounded-lg border border-(--color-border) bg-(--color-background-light) px-3 py-2 text-center text-white/90">
            {player.name}: {player.answer || "Ответ не дан"}
          </p>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-xl rounded-xl bg-(--color-background-light) px-4 py-2 text-center text-white">
        Правильный ответ: {correctAnswer}
      </p>
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onContinue}
          className="px-8 py-2 rounded-xl border-2 border-(--color-border) text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors"
        >
          Показать победителя
        </button>
      </div>
    </section>
  );
}

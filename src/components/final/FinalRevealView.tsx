import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalRevealViewProps = {
  participants: FinalParticipant[];
  correctAnswer: string;
  onContinue: () => void;
};

export default function FinalRevealView({ participants, correctAnswer, onContinue }: FinalRevealViewProps) {
  const sorted = [...participants].sort((a, b) => b.finalScore - a.finalScore);
  const winner = sorted[0] ?? null;
  const others = winner ? sorted.filter((p) => p.id !== winner.id) : sorted;

  return (
    <section className="w-full max-w-6xl mx-auto px-2 py-2 flex flex-col items-center">
      <div className="flex flex-col md:flex-row gap-6 items-center justify-center w-full">
        {winner ? (
          <div className="flex flex-col items-center gap-3">
            <FinalPlayerTile
              name={winner.name}
              score={winner.finalScore}
              appearance={winner.appearance}
              borderColor={winner.isCorrect ? "#00d084" : "#ff3b5c"}
              footerText={`${winner.isCorrect ? "+" : "-"} ставка ${winner.stake ?? 0}$`}
              avatarSize={160}
              maxWidth={320}
            />
            <p className="w-fit rounded-lg border border-(--color-border) bg-(--color-background-light) px-3 py-2 text-center text-white/90">
              {winner.name}: {winner.answer || "Ответ не дан"}
            </p>
          </div>
        ) : null}
        {others.length > 0 ? (
          <div className="flex flex-col gap-4 rounded-xl bg-(--color-background-light) p-4 max-w-[280px] w-full">
            {others.map((player) => (
              <div key={player.id} className="flex flex-col items-center gap-2">
                <FinalPlayerTile
                  name={player.name}
                  score={player.finalScore}
                  appearance={player.appearance}
                  borderColor={player.isCorrect ? "#00d084" : "#ff3b5c"}
                  footerText={`${player.isCorrect ? "+" : "-"} ставка ${player.stake ?? 0}$`}
avatarSize={116}
                maxWidth={260}
                />
                <p className="w-fit rounded-lg border border-(--color-border) bg-(--color-background-dark) px-3 py-1.5 text-center text-white/90 text-sm">
                  {player.name}: {player.answer || "Ответ не дан"}
                </p>
              </div>
            ))}
          </div>
        ) : null}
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

import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalStakeTurnViewProps = {
  player: FinalParticipant | null;
  stakeInput: string;
  onStakeInputChange: (value: string) => void;
  onConfirm: () => void;
};

export default function FinalStakeTurnView({
  player,
  stakeInput,
  onStakeInputChange,
  onConfirm,
}: FinalStakeTurnViewProps) {
  if (!player) return null;
  return (
    <section className="w-full max-w-4xl mx-auto px-2 py-2 flex flex-col items-center">
      <h2 className="text-center text-white mb-2" style={{ fontSize: "var(--font-size-h4)" }}>Секретная ставка</h2>
      <p className="text-center text-white/80 mb-4">Отвечает: {player.name}</p>
      <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full mt-4">
        <FinalPlayerTile name={player.name} score={player.score} avatarSource={player.avatarSource} cardCustomization={player.cardCustomization} avatarSize={200} />
        <div className="rounded-xl bg-(--color-background-light) p-4 text-white/90 flex flex-col gap-3 justify-between max-w-xl w-full">
          <p>Остальным игрокам просьба отвернуться или выйти из комнаты.</p>
          <p>Введите ставку от 1 до {player.score}.</p>
          <input
            type="number"
            min={1}
            max={player.score}
            value={stakeInput}
            onChange={(event) => onStakeInputChange(event.target.value)}
            className="w-full rounded-lg border border-(--color-border) bg-(--color-background-dark) px-3 py-2 text-white"
            placeholder="Ставка"
          />
          <button
            type="button"
            onClick={onConfirm}
            className="self-center px-8 py-2 rounded-xl border-2 border-(--color-border) hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors btn-hover-scale"
          >
            Готово
          </button>
        </div>
      </div>
    </section>
  );
}

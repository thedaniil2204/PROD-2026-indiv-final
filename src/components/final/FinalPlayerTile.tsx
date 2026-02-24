import PlayerAvatar from "@/components/start/PlayerAvatar";
import { CARD_BACKGROUND_CLASSES, type AvatarSource, type CardCustomization } from "@/types/character";

type FinalPlayerTileProps = {
  name: string;
  score: number;
  avatarSource?: AvatarSource | null;
  cardCustomization?: CardCustomization | null;
  borderColor?: string;
  footerText?: string;
  /** Размер превью персонажа (по умолчанию 92) */
  avatarSize?: number;
  /** Макс. ширина карточки (по умолчанию 260) */
  maxWidth?: number;
};

export default function FinalPlayerTile({
  name,
  score,
  avatarSource,
  cardCustomization,
  borderColor = "var(--color-border)",
  footerText,
  avatarSize = 92,
  maxWidth = 260,
}: FinalPlayerTileProps) {
  const bgClass = cardCustomization ? CARD_BACKGROUND_CLASSES[cardCustomization.cardBackground] : "card-bg-dark";
  const avatarFrame = cardCustomization?.avatarFrame ?? "default";

  return (
    <article
      className={`rounded-xl p-3 ${bgClass}`}
      style={{
        borderWidth: 2,
        borderColor,
        borderStyle: "solid",
        width: "100%",
        maxWidth,
        marginLeft: "auto",
        marginRight: "auto",
      }}
    >
      <div className="flex justify-center py-2">
        <PlayerAvatar avatarSource={avatarSource} size={avatarSize} avatarFrame={avatarFrame} />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-white/90">{name}</span>
        <span style={{ color: "var(--color-money)" }}>{score}$</span>
      </div>
      {footerText ? (
        <div className="mt-2 rounded-lg border border-(--color-border) px-3 py-1 text-center text-white/85">
          {footerText}
        </div>
      ) : null}
    </article>
  );
}

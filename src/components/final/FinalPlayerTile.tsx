import CharacterPreview from "@/components/start/CharacterPreview";
import { DEFAULT_APPEARANCE, type CharacterAppearance } from "@/types/character";

type FinalPlayerTileProps = {
  name: string;
  score: number;
  appearance?: CharacterAppearance;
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
  appearance,
  borderColor = "var(--color-border)",
  footerText,
  avatarSize = 92,
  maxWidth = 260,
}: FinalPlayerTileProps) {
  return (
    <article
      className="rounded-xl bg-(--color-background-light) p-3"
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
      <div className="rounded-lg border-2 border-(--color-border) overflow-hidden flex justify-center py-2">
        <CharacterPreview appearance={appearance ?? DEFAULT_APPEARANCE} size={avatarSize} />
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

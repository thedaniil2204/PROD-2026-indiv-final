import type { AvatarSource, CardCustomization, CharacterAppearance } from "@/types/character";
import { DEFAULT_CARD_CUSTOMIZATION } from "@/types/character";

export type Screen = "start" | "character-editor";

export type StartPlayer = {
  name: string;
  key: string;
  characterIndex?: number;
  appearance?: CharacterAppearance;
  avatarSource?: AvatarSource;
  cardCustomization?: CardCustomization;
};

export const INITIAL_PLAYERS: StartPlayer[] = [
  { name: "", key: "", avatarSource: { type: "preset", presetIndex: 0 }, cardCustomization: DEFAULT_CARD_CUSTOMIZATION },
  { name: "", key: "", avatarSource: { type: "preset", presetIndex: 0 }, cardCustomization: DEFAULT_CARD_CUSTOMIZATION },
  { name: "", key: "", avatarSource: { type: "preset", presetIndex: 0 }, cardCustomization: DEFAULT_CARD_CUSTOMIZATION },
];

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 20;

const SPACE_KEY_TOKEN = "__SPACE_KEY__";

export function buildPreparedPlayers(players: StartPlayer[]) {
  return players.map((player, index) => ({
    id: `p${index + 1}`,
    name: player.name.trim() || `Игрок ${index + 1}`,
    key: player.key,
    characterIndex: player.characterIndex,
    appearance: player.appearance,
    avatarSource: player.avatarSource,
    cardCustomization: player.cardCustomization ?? DEFAULT_CARD_CUSTOMIZATION,
    score: 0,
  }));
}

export function validateStartPlayers(players: StartPlayer[]): string[] {
  const errors: string[] = [];

  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    errors.push(`Количество игроков должно быть от ${MIN_PLAYERS} до ${MAX_PLAYERS}.`);
  }

  const trimmedNames = players.map((player) => player.name.trim());
  const keys = players.map((player) => player.key);

  const hasEmptyName = trimmedNames.some((name) => name.length === 0);
  if (hasEmptyName) {
    errors.push("Заполните имя каждого игрока.");
  }

  const hasShortName = trimmedNames.some(
    (name) => name.length > 0 && name.length < MIN_NAME_LENGTH
  );
  if (hasShortName) {
    errors.push(`Имя игрока должно содержать минимум ${MIN_NAME_LENGTH} символа.`);
  }

  const hasTooLongName = trimmedNames.some((name) => name.length > MAX_NAME_LENGTH);
  if (hasTooLongName) {
    errors.push(`Имя игрока не должно превышать ${MAX_NAME_LENGTH} символов.`);
  }

  const hasEmptyKey = keys.some((key) => key.length === 0);
  if (hasEmptyKey) {
    errors.push("Назначьте клавишу ответа каждому игроку.");
  }

  const normalizedNameSet = new Set(
    trimmedNames.map((name) => name.toLowerCase()).filter(Boolean)
  );
  if (normalizedNameSet.size !== trimmedNames.filter(Boolean).length) {
    errors.push("Имена игроков должны быть уникальными.");
  }

  const normalizedKeys = keys
    .map((key) => (key === " " ? SPACE_KEY_TOKEN : key.trim()))
    .filter(Boolean);
  if (new Set(normalizedKeys).size !== normalizedKeys.length) {
    errors.push("Клавиши игроков должны быть уникальными.");
  }

  return errors;
}


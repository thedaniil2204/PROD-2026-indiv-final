export type HairStyle = "short" | "long" | "ponytail" | "mohawk";
export type OutfitStyle = "hoodie" | "jacket" | "armor" | "shirt";
export type AccessoryType = "none" | "glasses" | "earring";

/** Цвета фона круга у редактированного аватара (SVG): разные цвета для выбора. */
export const AVATAR_BACKGROUND_COLORS = [
  "#2d1f4e", /* фиолетовый */
  "#4a2c2c", /* красный/бордовый */
  "#1e3d2e", /* зелёный */
  "#1e2d4a", /* синий */
  "#4a4a1e", /* жёлтый/оливковый */
];

export type CharacterAppearance = {
  skinTone: string;
  hairColor: string;
  outfitColor: string;
  hairStyle: HairStyle;
  outfitStyle: OutfitStyle;
  accessory: AccessoryType;
  /** Цвет фона круга у аватара (только для type: "editor"). */
  avatarBackgroundColor?: string;
};

/** Источник аватара: пресет, загруженное фото или персонаж из редактора. */
export type AvatarSource =
  | { type: "preset"; presetIndex: number }
  | { type: "custom"; dataUrl: string }
  | { type: "editor"; appearance: CharacterAppearance };

export type AvatarFrameStyle = "default" | "round" | "double";
export type CardBackgroundStyle = "default" | "dark" | "accent" | "gradient1";

/** Настройки карточки: рамка аватара и фон. */
export type CardCustomization = {
  avatarFrame: AvatarFrameStyle;
  cardBackground: CardBackgroundStyle;
};

export const AVATAR_FRAME_OPTIONS: AvatarFrameStyle[] = ["default", "round", "double"];
export const CARD_BACKGROUND_OPTIONS: CardBackgroundStyle[] = ["default", "dark", "accent", "gradient1"];

export const AVATAR_FRAME_LABELS: Record<AvatarFrameStyle, string> = {
  default: "Обычная",
  round: "Круглая",
  double: "Двойная",
};

export const CARD_BACKGROUND_LABELS: Record<CardBackgroundStyle, string> = {
  default: "Светлый",
  dark: "Тёмный",
  accent: "Акцент",
  gradient1: "Градиент",
};

export const DEFAULT_CARD_CUSTOMIZATION: CardCustomization = {
  avatarFrame: "default",
  cardBackground: "dark",
};

/** CSS-классы для фона карточки игрока (см. globals.css). */
export const CARD_BACKGROUND_CLASSES: Record<CardBackgroundStyle, string> = {
  default: "card-bg-default",
  dark: "card-bg-dark",
  accent: "card-bg-accent",
  gradient1: "card-bg-gradient1",
};

export const SKIN_TONES = [
  "#f3d3b8",
  "#ddb18f",
  "#c58b67",
  "#9e6546",
  "#6e4230",
];

export const HAIR_COLORS = [
  "#4b2e2a",
  "#6b3f35",
  "#c6824a",
  "#231a1a",
  "#7f2f91",
  "#2d5ea7",
];

export const OUTFIT_COLORS = [
  "#293b72",
  "#3e8c4a",
  "#8d2e2e",
  "#7150c8",
  "#2f6a70",
  "#8a6b2d",
];

export const HAIR_STYLE_OPTIONS: HairStyle[] = ["short", "long", "ponytail", "mohawk"];
export const OUTFIT_STYLE_OPTIONS: OutfitStyle[] = ["hoodie", "jacket", "armor", "shirt"];
export const ACCESSORY_OPTIONS: AccessoryType[] = ["none", "glasses", "earring"];

export const HAIR_STYLE_LABELS: Record<HairStyle, string> = {
  short: "Короткая",
  long: "Длинная",
  ponytail: "Хвост",
  mohawk: "Ирокез",
};

export const OUTFIT_STYLE_LABELS: Record<OutfitStyle, string> = {
  hoodie: "Худи",
  jacket: "Куртка",
  armor: "Броня",
  shirt: "Рубашка",
};

export const ACCESSORY_LABELS: Record<AccessoryType, string> = {
  none: "Без аксессуара",
  glasses: "Очки",
  earring: "Серьга",
};

export const DEFAULT_APPEARANCE: CharacterAppearance = {
  skinTone: SKIN_TONES[1],
  hairColor: HAIR_COLORS[0],
  outfitColor: OUTFIT_COLORS[0],
  hairStyle: "short",
  outfitStyle: "hoodie",
  accessory: "none",
  avatarBackgroundColor: AVATAR_BACKGROUND_COLORS[0],
};


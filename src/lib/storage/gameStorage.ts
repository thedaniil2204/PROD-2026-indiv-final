import type { QuestionPhase, RoundCellKey, RoundState } from "@/types/game";
import type { AvatarSource, CardCustomization, CharacterAppearance } from "@/types/character";
import { AVATAR_FRAME_OPTIONS, DEFAULT_APPEARANCE, DEFAULT_CARD_CUSTOMIZATION } from "@/types/character";

export type StoredRoundPlayer = {
  id: string;
  name: string;
  key?: string;
  characterIndex?: number;
  appearance?: CharacterAppearance;
  score: number;
  /** Источник аватара (пресет / загрузка / редактор). При отсутствии восстанавливается из appearance. */
  avatarSource?: AvatarSource;
  /** Рамка аватара и фон карточки. */
  cardCustomization?: CardCustomization;
};

function normalizeStoredPlayer(raw: StoredRoundPlayer): StoredRoundPlayer {
  const appearance = raw.appearance ?? DEFAULT_APPEARANCE;
  const avatarSource: AvatarSource =
    raw.avatarSource ?? { type: "editor", appearance };
  const rawCard = raw.cardCustomization ?? DEFAULT_CARD_CUSTOMIZATION;
  const avatarFrame = AVATAR_FRAME_OPTIONS.includes(rawCard.avatarFrame as "default" | "round" | "double")
    ? rawCard.avatarFrame
    : "default";
  const cardCustomization: CardCustomization = { ...rawCard, avatarFrame };
  return {
    ...raw,
    appearance,
    avatarSource,
    cardCustomization,
  };
}

const STORAGE_PREFIX = "tvgame:v1";
const PLAYERS_KEY = `${STORAGE_PREFIX}:players`;
const FINAL_KEY = `${STORAGE_PREFIX}:final`;
const roundStateKey = (roundId: string) => `${STORAGE_PREFIX}:round:${roundId}`;

function canUseStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function toQuestionPhase(value: unknown): QuestionPhase {
  if (
    value === "idle" ||
    value === "waiting_buzz" ||
    value === "answering" ||
    value === "resolved" ||
    value === "cat_choose_target" ||
    value === "cat_choose_stake" ||
    value === "cat_answering" ||
    value === "auction_bidding" ||
    value === "auction_answering"
  ) {
    return value;
  }
  return "idle";
}

function toNullableNonNegativeNumber(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return null;
  }
  return value;
}

function toNullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function toNullableStringOrStringArray(value: unknown): string | string[] | null {
  if (value == null) return null;
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value;
  return null;
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function toNumberArray(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((item): item is number => typeof item === "number" && Number.isFinite(item))
    : [];
}

export function savePlayers(players: StoredRoundPlayer[]): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
}

export function loadPlayers(): StoredRoundPlayer[] | null {
  if (!canUseStorage()) return null;
  const parsed = safeParse<StoredRoundPlayer[]>(window.localStorage.getItem(PLAYERS_KEY));
  if (!parsed || !Array.isArray(parsed)) return null;
  return parsed.map(normalizeStoredPlayer);
}

export function saveRoundState(roundId: string, state: RoundState): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(roundStateKey(roundId), JSON.stringify(state));
}

export function loadRoundState(roundId: string): RoundState | null {
  if (!canUseStorage()) return null;
  const parsed = safeParse<RoundState>(window.localStorage.getItem(roundStateKey(roundId)));
  if (!parsed) return null;
  if (parsed.roundId && parsed.roundId !== roundId) return null;
  

  return {
    roundId: parsed.roundId ?? roundId,
    view: parsed.view === "question" ? "question" : "board",
    currentQuestionId: typeof parsed.currentQuestionId === "number" ? parsed.currentQuestionId : null,
    answeredCellKeys: Array.isArray(parsed.answeredCellKeys)
      ? parsed.answeredCellKeys.filter((item): item is RoundCellKey => typeof item === "string")
      : [],
    questionPhase: toQuestionPhase(parsed.questionPhase),
    activeResponderId: toNullableString(parsed.activeResponderId),
    failedResponderIds: toStringArray(parsed.failedResponderIds),
    remainingSeconds: toNullableNonNegativeNumber(parsed.remainingSeconds),
    chooserPlayerId: toNullableString(parsed.chooserPlayerId),
    specialLabel: toNullableString(parsed.specialLabel),
    specialQuestion: toNullableString(parsed.specialQuestion),
    specialAnswer: toNullableStringOrStringArray(parsed.specialAnswer),
    catTargetPlayerId: toNullableString(parsed.catTargetPlayerId),
    catStake: toNullableNonNegativeNumber(parsed.catStake),
    auctionCurrentBid: toNullableNonNegativeNumber(parsed.auctionCurrentBid),
    auctionResponderId: toNullableString(parsed.auctionResponderId),
    auctionTurnPlayerId: toNullableString(parsed.auctionTurnPlayerId),
    auctionPassedPlayerIds: toStringArray(parsed.auctionPassedPlayerIds),
    catInBagQuestionIds: toNumberArray(parsed.catInBagQuestionIds),
    auctionQuestionIds: toNumberArray(parsed.auctionQuestionIds),
  };
}

export function clearGameState(): void {
  if (!canUseStorage()) return;

  window.localStorage.removeItem(PLAYERS_KEY);
  window.localStorage.removeItem(FINAL_KEY);
  const prefix = `${STORAGE_PREFIX}:round:`;
  const keysToRemove: string[] = [];

  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(prefix)) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => window.localStorage.removeItem(key));
}

/** URL готовых аватаров (пресеты) для выбора в разделе «Персонажи игроков». */
export const PRESET_AVATAR_URLS: string[] = [
  "/avatars/1.svg",
  "/avatars/2.svg",
  "/avatars/3.svg",
  "/avatars/4.svg",
  "/avatars/5.svg",
  "/avatars/6.svg",
];

export function getPresetAvatarUrl(presetIndex: number): string | null {
  if (presetIndex < 0 || presetIndex >= PRESET_AVATAR_URLS.length) return null;
  return PRESET_AVATAR_URLS[presetIndex] ?? null;
}

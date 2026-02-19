"use client";

import type { RoundTopic, SpecialQuestionBankItem } from "@/types/game";

export function matchesPlayerKey(playerKey: string | undefined, event: KeyboardEvent): boolean {
  if (!playerKey) return false;
  if (playerKey === " ") return event.code === "Space" || event.key === " ";
  return event.key.toLowerCase() === playerKey.toLowerCase();
}

export function pickRandomSpecialItem(pool: SpecialQuestionBankItem[]): SpecialQuestionBankItem | null {
  if (pool.length === 0) return null;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

export function pickRandomCatItem(
  pool: SpecialQuestionBankItem[],
  roundTopicLabels: string[]
): SpecialQuestionBankItem | null {
  const forbidden = new Set(roundTopicLabels.map((label) => label.trim().toLowerCase()));
  const filtered = pool.filter((item) => !forbidden.has(item.label.trim().toLowerCase()));
  return pickRandomSpecialItem(filtered.length > 0 ? filtered : pool);
}

export function applySpecialQuestionTypes(
  topics: RoundTopic[],
  catInBagQuestionIds: number[],
  auctionQuestionIds: number[]
): RoundTopic[] {
  const catSet = new Set(catInBagQuestionIds);
  const auctionSet = new Set(auctionQuestionIds);
  return topics.map((topic) => ({
    ...topic,
    questions: topic.questions.map((question) => ({
      ...question,
      type: catSet.has(question.id) ? "cat_in_bag" : auctionSet.has(question.id) ? "auction" : "regular",
    })),
  }));
}

export function collectSpecialQuestionIds(topics: RoundTopic[]): {
  catInBagQuestionIds: number[];
  auctionQuestionIds: number[];
} {
  const catInBagQuestionIds: number[] = [];
  const auctionQuestionIds: number[] = [];
  topics.forEach((topic) => {
    topic.questions.forEach((question) => {
      if (question.type === "cat_in_bag") {
        catInBagQuestionIds.push(question.id);
      } else if (question.type === "auction") {
        auctionQuestionIds.push(question.id);
      }
    });
  });
  return { catInBagQuestionIds, auctionQuestionIds };
}

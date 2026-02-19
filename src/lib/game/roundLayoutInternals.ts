import type { QuestionType, RoundData, RoundQuestion, RoundTopic } from "@/types/game";

export const ROUND_POINTS: Record<RoundData["roundId"], number[]> = {
  "1": [100, 200, 300, 400, 500],
  "2": [200, 400, 600, 800, 1000],
};

export function cloneRound(round: RoundData): RoundData {
  return {
    roundId: round.roundId,
    topics: round.topics.map((topic) => ({
      ...topic,
      questions: topic.questions.map((question) => ({ ...question })),
    })),
  };
}

export function shuffleArray<T>(list: T[]): T[] {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function flattenQuestions(topics: RoundTopic[]): RoundQuestion[] {
  return topics.flatMap((topic) => topic.questions);
}

export function markSpecialQuestions(topics: RoundTopic[], specialQuestionsCount: number): RoundTopic[] {
  if (specialQuestionsCount <= 0) return topics;
  const questions = flattenQuestions(topics);
  const shuffled = shuffleArray(questions);
  const selectedIds = shuffled
    .slice(0, Math.min(specialQuestionsCount, questions.length))
    .map((question) => question.id);
  const catInBagIds = new Set(selectedIds.filter((_, index) => index % 2 === 0));
  const auctionIds = new Set(selectedIds.filter((_, index) => index % 2 !== 0));
  return topics.map((topic) => ({
    ...topic,
    questions: topic.questions.map((question) => ({
      ...question,
      type: (catInBagIds.has(question.id)
        ? "cat_in_bag"
        : auctionIds.has(question.id)
          ? "auction"
          : "regular") as QuestionType,
    })),
  }));
}

export function markTypedSpecialQuestions(
  topics: RoundTopic[],
  catInBagCount: number,
  auctionCount: number
): RoundTopic[] {
  if (catInBagCount <= 0 && auctionCount <= 0) return topics;
  const questions = shuffleArray(flattenQuestions(topics));
  const catCount = Math.min(catInBagCount, questions.length);
  const catIds = new Set(questions.slice(0, catCount).map((question) => question.id));
  const auctionPool = questions.filter((question) => !catIds.has(question.id));
  const auctionIds = new Set(
    auctionPool.slice(0, Math.min(auctionCount, auctionPool.length)).map((question) => question.id)
  );
  return topics.map((topic) => ({
    ...topic,
    questions: topic.questions.map((question) => ({
      ...question,
      type: (catIds.has(question.id) ? "cat_in_bag" : auctionIds.has(question.id) ? "auction" : "regular") as QuestionType,
    })),
  }));
}

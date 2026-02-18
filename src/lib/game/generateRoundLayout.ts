import type { QuestionType, RoundCellKey, RoundData, RoundQuestion, RoundTopic } from "@/types/game";

type GenerateRoundLayoutOptions = {
  shuffleTopics?: boolean;
  specialQuestionsCount?: number;
  catInBagCount?: number;
  auctionCount?: number;
};

const DEFAULT_OPTIONS: Required<GenerateRoundLayoutOptions> = {
  shuffleTopics: false,
  specialQuestionsCount: 0,
  catInBagCount: 0,
  auctionCount: 0,
};

const ALLOWED_POINTS = [100, 200, 300, 400, 500];

function cloneRound(round: RoundData): RoundData {
  return {
    roundId: round.roundId,
    topics: round.topics.map((topic) => ({
      ...topic,
      questions: topic.questions.map((question) => ({ ...question })),
    })),
  };
}

function shuffleArray<T>(list: T[]): T[] {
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

function markSpecialQuestions(topics: RoundTopic[], specialQuestionsCount: number): RoundTopic[] {
  if (specialQuestionsCount <= 0) return topics;

  const questions = flattenQuestions(topics);
  const shuffled = shuffleArray(questions);
  const selectedIds = shuffled.slice(0, Math.min(specialQuestionsCount, questions.length)).map((question) => question.id);
  const catInBagIds = new Set(
    selectedIds.filter((_, index) => index % 2 === 0)
  );
  const auctionIds = new Set(
    selectedIds.filter((_, index) => index % 2 !== 0)
  );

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

function markTypedSpecialQuestions(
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
      type: (catIds.has(question.id)
        ? "cat_in_bag"
        : auctionIds.has(question.id)
          ? "auction"
          : "regular") as QuestionType,
    })),
  }));
}

export function getCellKey(topicId: number, points: number): RoundCellKey {
  return `${topicId}:${points}`;
}

export function isCellAnswered(answeredCellKeys: RoundCellKey[], topicId: number, points: number): boolean {
  return answeredCellKeys.includes(getCellKey(topicId, points));
}

export function findQuestionByCell(
  topics: RoundTopic[],
  topicId: number,
  points: number
): RoundQuestion | null {
  const topic = topics.find((item) => item.id === topicId);
  if (!topic) return null;
  return topic.questions.find((question) => question.points === points) ?? null;
}

export function isRoundDataValid(round: RoundData): boolean {
  if (!round.topics.length) return false;

  return round.topics.every((topic) => {
    if (!topic.label.trim()) return false;
    if (topic.questions.length !== 5) return false;

    const seenPoints = new Set<number>();

    for (const question of topic.questions) {
      if (!question.question.trim() || !question.answer.trim()) return false;
      if (!ALLOWED_POINTS.includes(question.points)) return false;
      if (seenPoints.has(question.points)) return false;
      seenPoints.add(question.points);
    }

    return true;
  });
}

export function generateRoundLayout(
  baseRound: RoundData,
  options: GenerateRoundLayoutOptions = {}
): RoundData {
  const config = { ...DEFAULT_OPTIONS, ...options };
  const round = cloneRound(baseRound);

  if (config.shuffleTopics) {
    round.topics = shuffleArray(round.topics);
  }

  if (config.catInBagCount > 0 || config.auctionCount > 0) {
    round.topics = markTypedSpecialQuestions(round.topics, config.catInBagCount, config.auctionCount);
    return round;
  }

  round.topics = markSpecialQuestions(round.topics, config.specialQuestionsCount);

  return round;
}

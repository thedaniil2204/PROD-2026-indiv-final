import { getPrimaryAnswer } from "@/lib/game/answerCheck";
import {
  cloneRound,
  markSpecialQuestions,
  markTypedSpecialQuestions,
  ROUND_POINTS,
  shuffleArray,
} from "@/lib/game/roundLayoutInternals";
import type { RoundCellKey, RoundData, RoundQuestion, RoundTopic } from "@/types/game";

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
  const allowedPoints = ROUND_POINTS[round.roundId];

  return round.topics.every((topic) => {
    if (!topic.label.trim()) return false;
    if (topic.questions.length !== 5) return false;

    const seenPoints = new Set<number>();

    for (const question of topic.questions) {
      if (!question.question.trim() || !getPrimaryAnswer(question.answer).trim()) return false;
      if (!allowedPoints.includes(question.points)) return false;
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

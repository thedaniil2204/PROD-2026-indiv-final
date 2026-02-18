import type { RoundQuestion, RoundTopic } from "@/types/game";
import type { RoundPlayer } from "@/features/round/model/types";

export function findQuestionById(
  topics: RoundTopic[],
  questionId: number | null
): RoundQuestion | null {
  if (!questionId) return null;
  for (const topic of topics) {
    const question = topic.questions.find((item) => item.id === questionId);
    if (question) return question;
  }
  return null;
}

export function toQuestionPlayers(
  players: RoundPlayer[]
): Array<{ id: string; name: string; key: string | null }> {
  return players.map((player) => ({ id: player.id, name: player.name, key: player.key ?? null }));
}


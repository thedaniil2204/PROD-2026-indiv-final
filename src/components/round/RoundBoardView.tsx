import React from "react";
import RoundPlayerCard from "@/components/round/RoundPlayerCard";
import type { RoundTopic } from "@/types/game";
import type { AvatarSource, CardCustomization } from "@/types/character";
import { getPrimaryAnswer } from "@/lib/game/answerCheck";
import { getCellKey } from "@/lib/game/generateRoundLayout";



const CELL_BASE_CLASS = [
  "rounded-xl border-2 border-(--color-border) flex items-center justify-center",
  "bg-(--color-background-dark) hover:border-(--color-accent) hover:bg-(--color-accent)/20",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent) transition-colors",
].join(" ");



type RoundBoardViewProps = {
  topics: RoundTopic[];
  answeredCellKeys: string[];
  onCellClick: (topicId: number, points: number) => void;
  chooserPlayerId: string | null;
  isDevMode?: boolean;
  players: Array<{
    id: string;
    name: string;
    key?: string;
    score: number;
    avatarSource?: AvatarSource | null;
    cardCustomization?: CardCustomization | null;
  }>;
};


export default function RoundBoardView({
  topics,
  answeredCellKeys,
  onCellClick,
  chooserPlayerId,
  isDevMode = false,
  players,
}: RoundBoardViewProps) {
  return (
    <>
      <main
        className="flex-1 min-w-0 flex flex-col overflow-hidden rounded-xl border-2 border-(--color-border)"
        style={{
          padding: "var(--content-margin)",
          backgroundColor: "var(--color-background-dark)",
          borderStyle: "solid",
        }}
      >
        <div
          className="flex-1 grid gap-3 min-h-0"
          style={{
            gridTemplateColumns: "minmax(250px, 1fr) repeat(5, 1fr)",
            gridTemplateRows: `repeat(${topics.length}, 1fr)`,
            gridAutoRows: "1fr",
          }}
        >
          {topics.map((topic) => (
            <React.Fragment key={topic.id}>
              <div
                className={`${CELL_BASE_CLASS} text-center font-medium`}
                style={{
                  color: "var(--color-text)",
                  fontSize: "var(--font-size-h7)",
                }}
              >
                {topic.label}
              </div>
              {topic.questions.map((question) => (
                (() => {
                  const isAnswered = answeredCellKeys.includes(getCellKey(topic.id, question.points));
                  const typeLabel =
                    question.type === "cat_in_bag" ? "Кот в мешке" : question.type === "auction" ? "Аукцион" : "Обычный";
                  const devHint = `Тип: ${typeLabel}\nВопрос: ${question.question}\nОтвет: ${getPrimaryAnswer(question.answer)}`;
                  return (
                <button
                  key={question.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => onCellClick(topic.id, question.points)}
                  title={isDevMode ? devHint : undefined}
                  className={`${CELL_BASE_CLASS} relative font-semibold ${isAnswered ? "opacity-40 cursor-not-allowed hover:border-(--color-border) hover:bg-(--color-background-dark)" : "cell-hover-lift"}`}
                  style={{
                    color: "var(--color-text)",
                    fontSize: "var(--font-size-h6)",
                  }}
                >
                  {isDevMode && question.type !== "regular" ? (
                    <span className="absolute right-2 top-1 text-[10px] text-(--color-accent)">
                      {question.type === "cat_in_bag" ? "CAT" : "AUC"}
                    </span>
                  ) : null}
                  {question.points}
                </button>
                  );
                })()
              ))}
            </React.Fragment>
          ))}
        </div>
      </main>

      <aside
        className="shrink-0 flex flex-col gap-3 rounded-xl border-2 border-(--color-border) p-3 overflow-auto"
        style={{
          minWidth: 180,
          minHeight: 300,
          width: 200,
          maxWidth: 220,
          backgroundColor: "var(--color-background-dark)",
          borderStyle: "solid",
        }}
      >
        {players.map((player) => (
          <RoundPlayerCard
            key={player.id}
            name={player.name}
            score={player.score.toString()}
            keyLabel={player.key}
            isChooser={chooserPlayerId === player.id}
            avatarSource={player.avatarSource}
            cardCustomization={player.cardCustomization}
          />
        ))}
      </aside>
    </>
  );
}

import React from "react";
import RoundPlayerCard from "@/components/round/RoundPlayerCard";

const TOPICS_COUNT = 5;
const POINTS = [100, 200, 300, 400, 500];

const CELL_BASE_CLASS = [
  "rounded-xl border-2 border-(--color-border) flex items-center justify-center",
  "bg-(--color-background-dark) hover:border-(--color-accent)/50",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent) transition-colors",
].join(" ");

const SIDEBAR_PLAYERS = [
  { name: "Имя", score: "200$" },
  { name: "Имя", score: "200$" },
  { name: "Имя", score: "200$" },
];

type RoundBoardViewProps = {
  onCellClick: (topicIndex: number, points: number) => void;
};

export default function RoundBoardView({ onCellClick }: RoundBoardViewProps) {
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
            gridTemplateRows: `repeat(${TOPICS_COUNT}, 1fr)`,
            gridAutoRows: "1fr",
          }}
        >
          {Array.from({ length: TOPICS_COUNT }, (_, topicIndex) => (
            <React.Fragment key={topicIndex}>
              <button
                type="button"
                onClick={() => onCellClick(topicIndex, 0)}
                className={`${CELL_BASE_CLASS} text-center font-medium`}
                style={{
                  color: "var(--color-text)",
                  fontSize: "var(--font-size-h7)",
                }}
              >
                Название темы
              </button>
              {POINTS.map((points) => (
                <button
                  key={points}
                  type="button"
                  onClick={() => onCellClick(topicIndex, points)}
                  className={`${CELL_BASE_CLASS} font-semibold`}
                  style={{
                    color: "var(--color-text)",
                    fontSize: "var(--font-size-h6)",
                  }}
                >
                  {points}
                </button>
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
        {SIDEBAR_PLAYERS.map((player, index) => (
          <RoundPlayerCard key={index} name={player.name} score={player.score} />
        ))}
      </aside>
    </>
  );
}

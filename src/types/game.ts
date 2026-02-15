export type Player = {
    name: string;
    key: string;
    characterIndex?: number;
    score: number;
    id: string;
};

export type RoundQuestion = {
    id: number;
    topicId: number;
    points: number;
    question: string;
    answer: string;
    type: QuestionType;
};

export type RoundTopic = {
    id: number;
    label: string;
    questions: RoundQuestion[];
};

export type RoundData = {
    roundId: "1" | "2"
    topics: RoundTopic[];
}

export type RoundCellKey = string

export type RoundState = {
    roundid: number;
    currentChooserPlayerId: string;
    currentQuestionI: string | null;
    answeredCellKeys: RoundCellKey[];
};

export type QuestionType = "regular" | "special"

export type TopicTipe = "regular" | "special"
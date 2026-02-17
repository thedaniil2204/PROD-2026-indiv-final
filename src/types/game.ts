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
export type QuestionPhase = "idle" | "waiting_buzz" | "answering" | "resolved"

export type RoundState = {
    roundId: string;
    view: "board" | "question";
    currentQuestionId: number | null;
    answeredCellKeys: RoundCellKey[];
    questionPhase: QuestionPhase
    activeResponderId: string | null
    failedResponderIds: string[]
    remainingSeconds: number | null
    chooserPlayerId: string | null
};

export type QuestionType = "regular" | "special"
export type TopicType = "regular" | "special"
type Player = {
    name: string;
    key: string;
    characterIndex?: number;
    score: number | null;
    id: number;
};

type RoundQuestion = {
    id: number;
    idTopic: number;
    points: number;
    question: string;
    answer: string;
    QuestionTipe: "regular" | "special";
};

type RoundTopic = {
    id: number;
    label: string;
    TopicTipe: "regular" | "special";
};

type RoundState = {
    id: number
};

type QuestionType = {
    name: string
};

type TopicTipe = {
    name: string
}
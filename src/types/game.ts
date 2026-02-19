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

export type SpecialQuestionBankItem = {
    id: string;
    label: string;
    question: string;
    answer: string;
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
export type QuestionPhase =
    | "idle"
    | "waiting_buzz"
    | "answering"
    | "resolved"
    | "cat_choose_target"
    | "cat_choose_stake"
    | "cat_answering"
    | "auction_bidding"
    | "auction_answering"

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
    specialLabel: string | null
    specialQuestion: string | null
    specialAnswer: string | null
    catTargetPlayerId: string | null
    catStake: number | null
    auctionCurrentBid: number | null
    auctionResponderId: string | null
    auctionTurnPlayerId: string | null
    auctionPassedPlayerIds: string[]
    catInBagQuestionIds: number[]
    auctionQuestionIds: number[]
};

export type QuestionType = "regular" | "cat_in_bag" | "auction"
export type TopicType = "regular" | "special"
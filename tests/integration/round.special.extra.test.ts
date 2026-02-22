import {
  reduceCatAnswer,
  reduceCatStakeSelection,
  reduceCatTargetSelection,
} from "@/features/round/model/machines/catInBagMachine";
import { reduceAuctionBid, reduceAuctionPass } from "@/features/round/model/machines/auctionMachine";

const players = [
  { id: "p1", name: "Аня", score: 300 },
  { id: "p2", name: "Боб", score: 500 },
];

const nextTurn = (currentPlayerId: string | null, passed: string[]) =>
  ["p1", "p2"].find((id) => id !== currentPlayerId && !passed.includes(id)) ?? null;

describe("round special extra integration", () => {
  it("cat: игнорирует выбор цели вне нужной фазы", () => {
    expect(reduceCatTargetSelection("waiting_buzz", "p1")).toBeNull();
  });

  it("cat: игнорирует ставку без выбранной цели", () => {
    expect(reduceCatStakeSelection("cat_choose_stake", null, 300)).toBeNull();
  });

  it("cat: неверный ответ уменьшает очки и возвращает chooser", () => {
    const result = reduceCatAnswer({
      questionPhase: "cat_answering",
      catStake: 300,
      catTargetPlayerId: "p2",
      activeResponderId: "p2",
      playerId: "p2",
      answerValue: "марс",
      expectedAnswer: "Сатурн",
      players: [{ id: "p2", name: "Боб", score: 500 }],
    });

    expect(result?.isCorrect).toBe(false);
    expect(result?.chooserPlayerId).toBe("p2");
    expect(result?.players[0]?.score).toBe(200);
  });

  it("auction: отклоняет ставку ниже минимума", () => {
    const result = reduceAuctionBid({
      questionPhase: "auction_bidding",
      currentQuestionPoints: 200,
      auctionTurnPlayerId: "p1",
      auctionResponderId: null,
      auctionCurrentBid: null,
      auctionPassedPlayerIds: [],
      players,
      bid: 199,
      getNextAuctionTurn: nextTurn,
    });
    expect(result).toBeNull();
  });

  it("auction: отклоняет ставку выше счета игрока", () => {
    const result = reduceAuctionBid({
      questionPhase: "auction_bidding",
      currentQuestionPoints: 200,
      auctionTurnPlayerId: "p1",
      auctionResponderId: null,
      auctionCurrentBid: null,
      auctionPassedPlayerIds: [],
      players,
      bid: 301,
      getNextAuctionTurn: nextTurn,
    });
    expect(result).toBeNull();
  });

  it("auction: при all-in лидера требует all-in от следующего", () => {
    const result = reduceAuctionBid({
      questionPhase: "auction_bidding",
      currentQuestionPoints: 200,
      auctionTurnPlayerId: "p2",
      auctionResponderId: "p1",
      auctionCurrentBid: 300,
      auctionPassedPlayerIds: [],
      players,
      bid: 400,
      getNextAuctionTurn: nextTurn,
    });
    expect(result).toBeNull();
  });

  it("auction: если следующий ход снова у лидера, сразу переход в answering", () => {
    const result = reduceAuctionBid({
      questionPhase: "auction_bidding",
      currentQuestionPoints: 200,
      auctionTurnPlayerId: "p2",
      auctionResponderId: "p1",
      auctionCurrentBid: 300,
      auctionPassedPlayerIds: ["p1"],
      players,
      bid: 500,
      getNextAuctionTurn: () => "p2",
    });
    expect(result).toEqual({ bid: 500, responderId: "p2", nextTurn: "p2", moveToAnswering: true });
  });

  it("auction: без лидера и без активных после паса закрывает вопрос", () => {
    const result = reduceAuctionPass({
      questionPhase: "auction_bidding",
      currentQuestionPoints: 200,
      auctionTurnPlayerId: "p1",
      auctionResponderId: null,
      auctionCurrentBid: null,
      auctionPassedPlayerIds: ["p2"],
      players,
      getNextAuctionTurn: nextTurn,
    });
    expect(result).toEqual({ type: "close", nextPassed: ["p2", "p1"] });
  });

  it("auction: без лидера и с одним активным выбирает answering_single", () => {
    const result = reduceAuctionPass({
      questionPhase: "auction_bidding",
      currentQuestionPoints: 200,
      auctionTurnPlayerId: "p1",
      auctionResponderId: null,
      auctionCurrentBid: null,
      auctionPassedPlayerIds: [],
      players,
      getNextAuctionTurn: nextTurn,
    });
    expect(result).toEqual({ type: "answering_single", nextPassed: ["p1"], responderId: "p2", bid: 200 });
  });
});

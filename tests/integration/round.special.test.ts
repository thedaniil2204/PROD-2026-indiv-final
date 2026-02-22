import {
  reduceCatAnswer,
  reduceCatStakeSelection,
  reduceCatTargetSelection,
} from "@/features/round/model/machines/catInBagMachine";
import { reduceAuctionBid, reduceAuctionPass } from "@/features/round/model/machines/auctionMachine";

describe("round special integration", () => {
  it("кот в мешке проходит этапы выбора и меняет счет цели", () => {
    const chooseTarget = reduceCatTargetSelection("cat_choose_target", "p2");
    expect(chooseTarget).toEqual({ catTargetPlayerId: "p2", nextPhase: "cat_choose_stake" });

    const chooseStake = reduceCatStakeSelection("cat_choose_stake", "p2", 500);
    expect(chooseStake).toEqual({ catStake: 500, activeResponderId: "p2", nextPhase: "cat_answering" });

    const answered = reduceCatAnswer({
      questionPhase: "cat_answering",
      catStake: 500,
      catTargetPlayerId: "p2",
      activeResponderId: "p2",
      playerId: "p2",
      answerValue: "сатурн",
      expectedAnswer: "Сатурн",
      players: [{ id: "p2", name: "Боб", score: 1000 }],
    });
    expect(answered?.isCorrect).toBe(true);
    expect(answered?.players[0]?.score).toBe(1500);
  });

  it("аукцион принимает валидную ставку и завершается после пасов", () => {
    const players = [
      { id: "p1", name: "Аня", score: 300 },
      { id: "p2", name: "Боб", score: 500 },
    ];
    const nextTurn = (currentPlayerId: string | null, passed: string[]) =>
      ["p1", "p2"].find((id) => id !== currentPlayerId && !passed.includes(id)) ?? null;

    const bid = reduceAuctionBid({
      questionPhase: "auction_bidding",
      currentQuestionPoints: 200,
      auctionTurnPlayerId: "p1",
      auctionResponderId: null,
      auctionCurrentBid: null,
      auctionPassedPlayerIds: [],
      players,
      bid: 200,
      getNextAuctionTurn: nextTurn,
    });
    expect(bid?.responderId).toBe("p1");

    const passByP2 = reduceAuctionPass({
      questionPhase: "auction_bidding",
      currentQuestionPoints: 200,
      auctionTurnPlayerId: "p2",
      auctionResponderId: "p1",
      auctionCurrentBid: 200,
      auctionPassedPlayerIds: [],
      players,
      getNextAuctionTurn: nextTurn,
    });
    expect(passByP2).toEqual({ type: "answering_existing", nextPassed: ["p2"], responderId: "p1" });
  });
});

"use client";

import useRoundCellClickHandler from "@/features/round/model/useRoundCellClickHandler";
import useRoundInteractionCommon from "@/features/round/model/useRoundInteractionCommon";
import useRoundSpecialActionHandlers from "@/features/round/model/useRoundSpecialActionHandlers";
import useRoundSubmitAnswerHandler from "@/features/round/model/useRoundSubmitAnswerHandler";
import type {
  UseRoundInteractionHandlersParams,
  UseRoundInteractionHandlersResult,
} from "@/features/round/model/roundInteraction.types";

export default function useRoundInteractionHandlers(
  params: UseRoundInteractionHandlersParams
): UseRoundInteractionHandlersResult {
  const { resetSpecialState, getNextAuctionTurn, closeCurrentQuestion, resolveAnswerWithDelay, handleBackToBoard } =
    useRoundInteractionCommon(params);

  const handleCellClick = useRoundCellClickHandler({
    params,
    resetSpecialState,
    getNextAuctionTurn,
  });

  const { handleSelectCatTarget, handleSelectCatStake, handleAuctionPlaceBid, handleAuctionPass } =
    useRoundSpecialActionHandlers({
      params,
      getNextAuctionTurn,
      closeCurrentQuestion,
    });

  const handleSubmitAnswer = useRoundSubmitAnswerHandler({
    params,
    closeCurrentQuestion,
    resolveAnswerWithDelay,
  });

  return {
    handleCellClick,
    handleBackToBoard,
    handleSubmitAnswer,
    handleSelectCatTarget,
    handleSelectCatStake,
    handleAuctionPlaceBid,
    handleAuctionPass,
    closeCurrentQuestion,
  };
}

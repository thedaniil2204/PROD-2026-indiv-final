import { getResumeRoute } from "@/features/start/model/useStartPageModel.helpers";
import { loadFinalState } from "@/lib/storage/finalStorage";
import { loadPlayers, loadRoundState } from "@/lib/storage/gameStorage";

vi.mock("@/lib/storage/gameStorage", () => ({
  loadPlayers: vi.fn(),
  loadRoundState: vi.fn(),
}));

vi.mock("@/lib/storage/finalStorage", () => ({
  loadFinalState: vi.fn(),
}));

describe("start recovery extra integration", () => {
  beforeEach(() => {
    vi.mocked(loadPlayers).mockReset();
    vi.mocked(loadRoundState).mockReset();
    vi.mocked(loadFinalState).mockReset();
  });

  it("не делает восстановление, если игроков нет", () => {
    vi.mocked(loadPlayers).mockReturnValue(null);
    expect(getResumeRoute()).toBeNull();
    expect(vi.mocked(loadFinalState)).not.toHaveBeenCalled();
    expect(vi.mocked(loadRoundState)).not.toHaveBeenCalled();
  });

  it("возвращает null, когда состояние игры не найдено", () => {
    vi.mocked(loadPlayers).mockReturnValue([{ id: "p1", name: "Аня", score: 100 }]);
    vi.mocked(loadFinalState).mockReturnValue(null);
    vi.mocked(loadRoundState).mockReturnValue(null);
    expect(getResumeRoute()).toBeNull();
  });

  it("приоритет финала выше раундов", () => {
    vi.mocked(loadPlayers).mockReturnValue([{ id: "p1", name: "Аня", score: 100 }]);
    vi.mocked(loadFinalState).mockReturnValue({} as never);
    vi.mocked(loadRoundState).mockImplementation(() => ({} as never));
    expect(getResumeRoute()).toBe("/final/");
  });

  it("приоритет round/2 выше round/1", () => {
    vi.mocked(loadPlayers).mockReturnValue([{ id: "p1", name: "Аня", score: 100 }]);
    vi.mocked(loadFinalState).mockReturnValue(null);
    vi.mocked(loadRoundState).mockImplementation((roundId: string) =>
      roundId === "2" || roundId === "1" ? ({} as never) : null
    );
    expect(getResumeRoute()).toBe("/round/2/");
  });
});

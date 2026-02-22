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

describe("start recovery integration", () => {
  beforeEach(() => {
    vi.mocked(loadPlayers).mockReset();
    vi.mocked(loadRoundState).mockReset();
    vi.mocked(loadFinalState).mockReset();
  });

  it("возвращает /final/, если найдено состояние финала", () => {
    vi.mocked(loadPlayers).mockReturnValue([{ id: "p1", name: "Аня", score: 100 }]);
    vi.mocked(loadFinalState).mockReturnValue({} as never);

    expect(getResumeRoute()).toBe("/final/");
  });

  it("возвращает /round/2/ и /round/1/ по приоритету", () => {
    vi.mocked(loadPlayers).mockReturnValue([{ id: "p1", name: "Аня", score: 100 }]);
    vi.mocked(loadFinalState).mockReturnValue(null);
    vi.mocked(loadRoundState).mockImplementation((roundId: string) =>
      roundId === "2" ? ({} as never) : null
    );

    expect(getResumeRoute()).toBe("/round/2/");

    vi.mocked(loadRoundState).mockImplementation((roundId: string) =>
      roundId === "1" ? ({} as never) : null
    );
    expect(getResumeRoute()).toBe("/round/1/");
  });
});

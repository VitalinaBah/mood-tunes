import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("lucide-react", () => ({
  Check: () => <span data-testid="icon-check" />,
  ArrowRight: () => <span data-testid="icon-arrowright" />,
  Music2: () => <span />, Heart: () => <span />, ThumbsDown: () => <span />,
  ExternalLink: () => <span />, LogOut: () => <span />, LayoutDashboard: () => <span />,
  Menu: () => <span />, X: () => <span />, Headphones: () => <span />,
  History: () => <span />, BarChart2: () => <span />,
  Flame: () => <span />, Star: () => <span />, TrendingUp: () => <span />,
}));

import Mood, { MOODS } from "../pages/Mood";
import * as axiosModule from "../api/axios";
import { renderWithProviders, makeAuth, makeToast } from "./helpers";

function setup() {
  const toast = makeToast();
  renderWithProviders(<Mood />, { auth: makeAuth(), toast });
  return { toast };
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(axiosModule.moodAPI, "createSession").mockResolvedValue({
    data: { sessionId: "sess-1", _id: "sess-1" },
  });
});

describe("Mood — MOODS export", () => {
  it("exports exactly 6 moods", () => {
    expect(MOODS).toHaveLength(6);
  });

  it("each mood has required fields", () => {
    MOODS.forEach(m => {
      expect(m).toHaveProperty("id");
      expect(m).toHaveProperty("label");
      expect(m).toHaveProperty("emoji");
      expect(m).toHaveProperty("color");
      expect(m).toHaveProperty("desc");
    });
  });
});

describe("Mood — rendering", () => {
  it("renders all 6 mood cards", () => {
    setup();
    expect(screen.getByText("Щасливий")).toBeInTheDocument();
    expect(screen.getByText("Сумний")).toBeInTheDocument();
    expect(screen.getByText("Енергійний")).toBeInTheDocument();
    expect(screen.getByText("Розслаблений")).toBeInTheDocument();
    expect(screen.getByText("Злий")).toBeInTheDocument();
    expect(screen.getByText("Романтичний")).toBeInTheDocument();
  });

  it("submit button is disabled when no mood selected", () => {
    setup();
    const btn = screen.getByRole("button", { name: /отримати музику/i });
    expect(btn).toBeDisabled();
  });
});

describe("Mood — selection", () => {
  it("enables submit after selecting a mood", async () => {
    setup();
    const happyBtn = screen.getByText("Щасливий").closest("button");
    fireEvent.click(happyBtn);
    const submit = screen.getByRole("button", { name: /отримати музику/i });
    await waitFor(() => expect(submit).not.toBeDisabled());
  });

  it("deselects mood on second click", async () => {
    setup();
    const happyBtn = screen.getByText("Щасливий").closest("button");
    fireEvent.click(happyBtn);
    fireEvent.click(happyBtn);
    const submit = screen.getByRole("button", { name: /отримати музику/i });
    await waitFor(() => expect(submit).toBeDisabled());
  });
});

describe("Mood — submission", () => {
  it("calls createSession with selected mood and intensity", async () => {
    const user = userEvent.setup();
    setup();
    fireEvent.click(screen.getByText("Щасливий").closest("button"));
    await user.click(screen.getByRole("button", { name: /отримати музику/i }));
    await waitFor(() =>
      expect(axiosModule.moodAPI.createSession).toHaveBeenCalledWith("happy", 3)
    );
  });

  it("stores moodSession in localStorage on success", async () => {
    const user = userEvent.setup();
    setup();
    fireEvent.click(screen.getByText("Сумний").closest("button"));
    await user.click(screen.getByRole("button", { name: /отримати музику/i }));
    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem("moodSession") || "null");
      expect(stored?.mood).toBe("sad");
    });
  });

  it("shows toast error on API failure", async () => {
    vi.spyOn(axiosModule.moodAPI, "createSession").mockRejectedValue({
      response: { data: { message: "Помилка" } },
    });
    const { toast } = setup();
    fireEvent.click(screen.getByText("Злий").closest("button"));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /отримати музику/i }));
    await waitFor(() =>
      expect(toast.show).toHaveBeenCalledWith("Помилка", "error")
    );
  });
});

describe("Mood — intensity slider", () => {
  it("renders intensity range input", () => {
    setup();
    const slider = document.querySelector("input[type='range']");
    expect(slider).toBeInTheDocument();
    expect(slider).toHaveAttribute("min", "1");
    expect(slider).toHaveAttribute("max", "5");
  });

  it("slider is pointer-events:none when no mood selected", () => {
    setup();
    const panel = document.querySelector("input[type='range']").closest("div[style*='opacity']");
    expect(panel.style.pointerEvents).toBe("none");
  });
});

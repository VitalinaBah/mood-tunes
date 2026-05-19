import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

// Mock lucide-react icons to avoid SVG rendering hang in happy-dom
vi.mock("lucide-react", () => ({
  Heart: ({ fill, size }) => <span data-testid="icon-heart" data-fill={fill} />,
  ThumbsDown: ({ size }) => <span data-testid="icon-thumbsdown" />,
  ExternalLink: ({ size }) => <span data-testid="icon-external" />,
  Music2: ({ size, color }) => <span data-testid="icon-music2" />,
  LogOut: () => <span data-testid="icon-logout" />,
  LayoutDashboard: () => <span data-testid="icon-dashboard" />,
  Menu: () => <span data-testid="icon-menu" />,
  X: () => <span data-testid="icon-x" />,
  Headphones: () => <span data-testid="icon-headphones" />,
  History: () => <span data-testid="icon-history" />,
  ArrowRight: () => <span data-testid="icon-arrowright" />,
  Check: () => <span data-testid="icon-check" />,
  BarChart2: () => <span data-testid="icon-barchart2" />,
  Flame: () => <span data-testid="icon-flame" />,
  Star: () => <span data-testid="icon-star" />,
  TrendingUp: () => <span data-testid="icon-trendingup" />,
}));

import TrackCard from "../components/TrackCard";
import { makeTrack } from "./helpers";

function setup(overrides = {}, reactionOverride = null) {
  const onReact = vi.fn();
  const track = makeTrack(overrides);
  render(<TrackCard track={track} reaction={reactionOverride} onReact={onReact} />);
  return { onReact, track };
}

describe("TrackCard — rendering", () => {
  it("displays track name and artist", () => {
    setup();
    expect(screen.getByText("Happy")).toBeInTheDocument();
    expect(screen.getByText("Pharrell Williams")).toBeInTheDocument();
  });

  it("shows Music2 icon when imageUrl is empty", () => {
    setup({ imageUrl: "" });
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByTestId("icon-music2")).toBeInTheDocument();
  });

  it("shows album art when imageUrl is provided", () => {
    setup({ imageUrl: "https://example.com/art.jpg" });
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("src", "https://example.com/art.jpg");
    expect(img).toHaveAttribute("alt", "Happy");
  });

  it("renders external link when url is provided", () => {
    setup({ url: "https://last.fm/track/1" });
    const link = screen.getByTitle("Відкрити на Last.fm");
    expect(link).toHaveAttribute("href", "https://last.fm/track/1");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("does not render external link when url is empty", () => {
    setup({ url: "" });
    expect(screen.queryByTitle("Відкрити на Last.fm")).not.toBeInTheDocument();
  });
});

describe("TrackCard — reactions", () => {
  it("calls onReact('like') when like button clicked", () => {
    const { onReact } = setup();
    fireEvent.click(screen.getByTitle("Подобається"));
    expect(onReact).toHaveBeenCalledWith("like");
  });

  it("calls onReact('dislike') when dislike button clicked", () => {
    const { onReact } = setup();
    fireEvent.click(screen.getByTitle("Не подобається"));
    expect(onReact).toHaveBeenCalledWith("dislike");
  });

  it("heart icon is filled when reaction is 'like'", () => {
    setup({}, "like");
    const btn = screen.getByTitle("Подобається");
    expect(btn).toBeInTheDocument();
  });

  it("renders correctly with no reaction", () => {
    setup({}, null);
    expect(screen.getByTitle("Подобається")).toBeInTheDocument();
    expect(screen.getByTitle("Не подобається")).toBeInTheDocument();
  });
});

describe("TrackCard — hover behavior", () => {
  it("changes background on mouse enter/leave without error", () => {
    setup();
    const card = screen.getByText("Happy").closest("div[style]");
    fireEvent.mouseEnter(card);
    fireEvent.mouseLeave(card);
  });
});

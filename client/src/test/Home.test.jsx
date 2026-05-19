import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

vi.mock("lucide-react", () => ({
  Music2: () => <span data-testid="icon-music2" />,
  Headphones: () => <span data-testid="icon-headphones" />,
  Heart: () => <span data-testid="icon-heart" />,
  History: () => <span data-testid="icon-history" />,
  ArrowRight: () => <span data-testid="icon-arrowright" />,
  Check: () => <span />, LogOut: () => <span />, LayoutDashboard: () => <span />,
  Menu: () => <span />, X: () => <span />, ThumbsDown: () => <span />,
  ExternalLink: () => <span />, BarChart2: () => <span />,
  Flame: () => <span />, Star: () => <span />, TrendingUp: () => <span />,
}));

import Home from "../pages/Home";
import { renderWithProviders, makeAuth } from "./helpers";

function setup(auth = makeAuth()) {
  renderWithProviders(<Home />, { auth });
}

describe("Home — rendering", () => {
  it("renders headline text", () => {
    setup();
    expect(screen.getByText(/Музика під твій/i)).toBeInTheDocument();
  });

  it("renders primary CTA to /mood", () => {
    setup();
    const link = screen.getByText(/Обрати настрій/i).closest("a");
    expect(link).toHaveAttribute("href", "/mood");
  });

  it("renders secondary CTA to /profile for authenticated users", () => {
    setup();
    const link = screen.getByText("Мій профіль").closest("a");
    expect(link).toHaveAttribute("href", "/profile");
  });

  it("does NOT show Зареєструватись link (wrong CTA for auth users)", () => {
    setup();
    expect(screen.queryByText("Зареєструватись")).not.toBeInTheDocument();
  });

  it("renders mood preview panel with mood entries", () => {
    setup();
    expect(screen.getByText("Щасливий")).toBeInTheDocument();
    expect(screen.getByText("Сумний")).toBeInTheDocument();
  });

  it("renders features section", () => {
    setup();
    expect(screen.getByText("Персональні рекомендації")).toBeInTheDocument();
    expect(screen.getByText("Зберігай улюблені")).toBeInTheDocument();
    expect(screen.getByText("Відстежуй настрої")).toBeInTheDocument();
  });

  it("renders stat counters", () => {
    setup();
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(screen.getByText("Last.fm")).toBeInTheDocument();
    expect(screen.getByText("∞")).toBeInTheDocument();
  });
});

describe("Home — MoodTunes brand panel", () => {
  it("renders faux recommendations section", () => {
    setup();
    expect(screen.getByText("Рекомендації")).toBeInTheDocument();
  });

  it("renders platform badge", () => {
    setup();
    expect(screen.getByText("Музична платформа")).toBeInTheDocument();
  });
});

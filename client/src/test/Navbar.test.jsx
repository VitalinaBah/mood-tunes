import { describe, it, expect, vi } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import Navbar from "../components/Navbar";
import { renderWithProviders, makeAuth, ADMIN_USER } from "./helpers";

const renderNav = (auth) => renderWithProviders(<Navbar />, { auth });

describe("Navbar — unauthenticated", () => {
  it("shows Увійти and Реєстрація links", () => {
    renderNav(makeAuth({ user: null, loading: false }));
    expect(screen.getByText("Увійти")).toBeInTheDocument();
    expect(screen.getByText("Реєстрація")).toBeInTheDocument();
  });

  it("does not show Головна or Настрій", () => {
    renderNav(makeAuth({ user: null, loading: false }));
    expect(screen.queryByText("Головна")).not.toBeInTheDocument();
    expect(screen.queryByText("Настрій")).not.toBeInTheDocument();
  });
});

describe("Navbar — authenticated regular user", () => {
  it("shows nav links", () => {
    renderNav(makeAuth({ loading: false }));
    expect(screen.getByText("Головна")).toBeInTheDocument();
    expect(screen.getByText("Настрій")).toBeInTheDocument();
    expect(screen.getByText("Профіль")).toBeInTheDocument();
  });

  it("does NOT show Admin link for regular user", () => {
    renderNav(makeAuth({ loading: false, isAdmin: false }));
    expect(screen.queryByText("Admin")).not.toBeInTheDocument();
  });

  it("shows logout button", () => {
    renderNav(makeAuth({ loading: false }));
    expect(screen.getByTitle("Вийти")).toBeInTheDocument();
  });

  it("calls logout when logout button clicked", () => {
    const logout = vi.fn();
    renderNav(makeAuth({ loading: false, logout }));
    fireEvent.click(screen.getByTitle("Вийти"));
    expect(logout).toHaveBeenCalledOnce();
  });
});

describe("Navbar — admin user", () => {
  it("shows Admin link for admin", () => {
    renderNav(makeAuth({ loading: false, user: ADMIN_USER, isAdmin: true }));
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });
});

describe("Navbar — MoodTunes logo", () => {
  it("renders brand name", () => {
    renderNav(makeAuth({ loading: false }));
    expect(screen.getByText("MoodTunes")).toBeInTheDocument();
  });
});

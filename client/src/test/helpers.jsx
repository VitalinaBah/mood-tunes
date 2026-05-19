/**
 * Shared test utilities — wrappers, factories, and mock builders.
 */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ToastContext } from "../context/ToastContext";

// ── Default auth context value ────────────────────────────────────────────────
export const DEFAULT_USER = {
  id: "user-1",
  name: "Test User",
  email: "test@example.com",
  role: "user",
  createdAt: "2024-01-01T00:00:00.000Z",
};

export const ADMIN_USER = { ...DEFAULT_USER, role: "admin", name: "Admin" };

export function makeAuth(overrides = {}) {
  return {
    user: DEFAULT_USER,
    isAdmin: false,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    ...overrides,
  };
}

export function makeToast() {
  return { show: vi.fn() };
}

// ── renderWithProviders ───────────────────────────────────────────────────────
export function renderWithProviders(
  ui,
  {
    auth = makeAuth(),
    toast = makeToast(),
    route = "/",
    initialEntries,
  } = {}
) {
  const entries = initialEntries ?? [route];
  return render(
    <AuthContext.Provider value={auth}>
      <ToastContext.Provider value={toast}>
        <MemoryRouter initialEntries={entries}>{ui}</MemoryRouter>
      </ToastContext.Provider>
    </AuthContext.Provider>
  );
}

// ── Mock track factory ────────────────────────────────────────────────────────
export function makeTrack(overrides = {}) {
  return {
    trackId: "track-1",
    trackName: "Happy",
    artist: "Pharrell Williams",
    imageUrl: "",
    url: "https://last.fm/track/1",
    ...overrides,
  };
}

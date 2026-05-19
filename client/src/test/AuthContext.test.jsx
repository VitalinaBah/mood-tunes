import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "../context/AuthContext";
import * as axiosModule from "../api/axios";

// ── Helpers ───────────────────────────────────────────────────────────────────
function Consumer() {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <div>loading</div>;
  return (
    <div>
      <span data-testid="user">{user ? user.name : "none"}</span>
      <span data-testid="admin">{String(isAdmin)}</span>
    </div>
  );
}

function renderProvider() {
  return render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>
  );
}

// ── Mocks ─────────────────────────────────────────────────────────────────────
const mockUser = { id: "u1", name: "Alice", email: "alice@test.com", role: "user", createdAt: "" };
const mockAdmin = { ...mockUser, role: "admin" };

beforeEach(() => {
  localStorage.clear();
});

describe("AuthContext — initial load", () => {
  it("sets loading=false and user=null when no token", async () => {
    vi.spyOn(axiosModule.authAPI, "getMe").mockRejectedValue(new Error("no token"));
    renderProvider();
    await waitFor(() => expect(screen.queryByText("loading")).not.toBeInTheDocument());
    expect(screen.getByTestId("user").textContent).toBe("none");
  });

  it("fetches user when token exists", async () => {
    localStorage.setItem("token", "fake-token");
    vi.spyOn(axiosModule.authAPI, "getMe").mockResolvedValue({ data: mockUser });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("Alice"));
  });

  it("clears token on failed getMe", async () => {
    localStorage.setItem("token", "bad-token");
    vi.spyOn(axiosModule.authAPI, "getMe").mockRejectedValue({ response: { status: 401 } });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("none"));
    expect(localStorage.getItem("token")).toBeNull();
  });
});

describe("AuthContext — isAdmin", () => {
  it("isAdmin=false for regular user", async () => {
    localStorage.setItem("token", "tok");
    vi.spyOn(axiosModule.authAPI, "getMe").mockResolvedValue({ data: mockUser });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("admin").textContent).toBe("false"));
  });

  it("isAdmin=true for admin user", async () => {
    localStorage.setItem("token", "tok");
    vi.spyOn(axiosModule.authAPI, "getMe").mockResolvedValue({ data: mockAdmin });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("admin").textContent).toBe("true"));
  });
});

describe("AuthContext — login / register / logout", () => {
  function ActionConsumer() {
    const { login, register, logout, user } = useAuth();
    return (
      <div>
        <span data-testid="user">{user?.name ?? "none"}</span>
        <button onClick={() => login("a@b.com", "pw")}>login</button>
        <button onClick={() => register("Bob", "b@b.com", "pw")}>register</button>
        <button onClick={logout}>logout</button>
      </div>
    );
  }

  it("login sets user and token", async () => {
    vi.spyOn(axiosModule.authAPI, "getMe").mockRejectedValue({});
    vi.spyOn(axiosModule.authAPI, "login").mockResolvedValue({
      data: { token: "tok", user: mockUser },
    });
    const { getByRole } = render(<AuthProvider><ActionConsumer /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("none"));
    await act(async () => { getByRole("button", { name: "login" }).click(); });
    expect(localStorage.getItem("token")).toBe("tok");
    expect(screen.getByTestId("user").textContent).toBe("Alice");
  });

  it("register sets user and token", async () => {
    vi.spyOn(axiosModule.authAPI, "getMe").mockRejectedValue({});
    vi.spyOn(axiosModule.authAPI, "register").mockResolvedValue({
      data: { token: "tok2", user: { ...mockUser, name: "Bob" } },
    });
    const { getByRole } = render(<AuthProvider><ActionConsumer /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("none"));
    await act(async () => { getByRole("button", { name: "register" }).click(); });
    expect(localStorage.getItem("token")).toBe("tok2");
    expect(screen.getByTestId("user").textContent).toBe("Bob");
  });

  it("logout clears user and token", async () => {
    localStorage.setItem("token", "tok");
    vi.spyOn(axiosModule.authAPI, "getMe").mockResolvedValue({ data: mockUser });
    const { getByRole } = render(<AuthProvider><ActionConsumer /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("Alice"));
    await act(async () => { getByRole("button", { name: "logout" }).click(); });
    expect(localStorage.getItem("token")).toBeNull();
    expect(screen.getByTestId("user").textContent).toBe("none");
  });
});

describe("AuthContext — auth:expired event", () => {
  it("clears user when auth:expired event fires", async () => {
    localStorage.setItem("token", "tok");
    vi.spyOn(axiosModule.authAPI, "getMe").mockResolvedValue({ data: mockUser });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("Alice"));
    await act(async () => {
      window.dispatchEvent(new CustomEvent("auth:expired"));
    });
    expect(screen.getByTestId("user").textContent).toBe("none");
  });
});

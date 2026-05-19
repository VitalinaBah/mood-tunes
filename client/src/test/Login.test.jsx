import { describe, it, expect, vi } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Login from "../pages/Login";
import { renderWithProviders, makeAuth } from "./helpers";

function setup(loginImpl = vi.fn()) {
  const auth = makeAuth({ user: null, loading: false, login: loginImpl });
  renderWithProviders(<Login />, { auth });
  return {
    email: screen.getByPlaceholderText("you@example.com"),
    password: screen.getByPlaceholderText("••••••••"),
    submit: screen.getByRole("button", { name: /увійти/i }),
    loginImpl,
  };
}

describe("Login — rendering", () => {
  it("renders form fields and submit button", () => {
    const { email, password, submit } = setup();
    expect(email).toBeInTheDocument();
    expect(password).toBeInTheDocument();
    expect(submit).toBeInTheDocument();
  });

  it("has a link to register page", () => {
    setup();
    expect(screen.getByText("Зареєструватись")).toBeInTheDocument();
  });
});

describe("Login — form interaction", () => {
  it("updates email and password fields", async () => {
    const user = userEvent.setup();
    const { email, password } = setup();
    await user.type(email, "test@example.com");
    await user.type(password, "secret123");
    expect(email).toHaveValue("test@example.com");
    expect(password).toHaveValue("secret123");
  });

  it("calls login with email and password on submit", async () => {
    const user = userEvent.setup();
    const loginImpl = vi.fn().mockResolvedValue({});
    const { email, password, submit } = setup(loginImpl);
    await user.type(email, "test@example.com");
    await user.type(password, "pass123");
    await user.click(submit);
    await waitFor(() => expect(loginImpl).toHaveBeenCalledWith("test@example.com", "pass123"));
  });

  it("shows error message on failed login", async () => {
    const user = userEvent.setup();
    const loginImpl = vi.fn().mockRejectedValue({
      response: { data: { message: "Невірний email або пароль" } },
    });
    const { email, password, submit } = setup(loginImpl);
    await user.type(email, "bad@example.com");
    await user.type(password, "wrong");
    await user.click(submit);
    await waitFor(() =>
      expect(screen.getByText("Невірний email або пароль")).toBeInTheDocument()
    );
  });

  it("shows generic error when no server message", async () => {
    const user = userEvent.setup();
    const loginImpl = vi.fn().mockRejectedValue(new Error("Network Error"));
    const { email, password, submit } = setup(loginImpl);
    await user.type(email, "a@b.com");
    await user.type(password, "123456");
    await user.click(submit);
    await waitFor(() =>
      expect(screen.getByText("Не вдалося увійти")).toBeInTheDocument()
    );
  });

  it("disables submit while loading", async () => {
    const user = userEvent.setup();
    // login never resolves — simulates slow network
    const loginImpl = vi.fn().mockReturnValue(new Promise(() => {}));
    const { email, password, submit } = setup(loginImpl);
    await user.type(email, "a@b.com");
    await user.type(password, "123456");
    await user.click(submit);
    expect(submit).toBeDisabled();
  });
});

import { describe, it, expect, vi } from "vitest";
import { screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("lucide-react", () => ({
  Music2: ({ size, color }) => <span data-testid="icon-music2" />,
  Heart: () => <span />, ThumbsDown: () => <span />, ExternalLink: () => <span />,
  LogOut: () => <span />, LayoutDashboard: () => <span />, Menu: () => <span />,
  X: () => <span />, Headphones: () => <span />, History: () => <span />,
  ArrowRight: () => <span />, Check: () => <span />, BarChart2: () => <span />,
  Flame: () => <span />, Star: () => <span />, TrendingUp: () => <span />,
}));

import Register from "../pages/Register";
import { renderWithProviders, makeAuth } from "./helpers";

function setup(registerImpl = vi.fn().mockResolvedValue({})) {
  const auth = makeAuth({ user: null, loading: false, register: registerImpl });
  renderWithProviders(<Register />, { auth });
  return {
    name:     screen.getByPlaceholderText("Ваше ім'я"),
    email:    screen.getByPlaceholderText("you@example.com"),
    password: screen.getByPlaceholderText("Мінімум 6 символів"),
    confirm:  screen.getByPlaceholderText("Повторіть пароль"),
    submit:   screen.getByRole("button", { name: /зареєструватись/i }),
    registerImpl,
  };
}

async function fillForm(fields, { name = "Alice", email = "alice@test.com", password = "password1", confirm = "password1" } = {}) {
  const user = userEvent.setup();
  await user.type(fields.name, name);
  await user.type(fields.email, email);
  await user.type(fields.password, password);
  await user.type(fields.confirm, confirm);
  return user;
}

describe("Register — rendering", () => {
  it("renders all four input fields", () => {
    const { name, email, password, confirm } = setup();
    expect(name).toBeInTheDocument();
    expect(email).toBeInTheDocument();
    expect(password).toBeInTheDocument();
    expect(confirm).toBeInTheDocument();
  });

  it("has a link to login page", () => {
    setup();
    expect(screen.getByText("Увійти")).toBeInTheDocument();
  });
});

describe("Register — input stability (the core bug fix)", () => {
  it("keeps focus and accumulates text in the name field across keystrokes", async () => {
    const user = userEvent.setup();
    const { name } = setup();
    await user.type(name, "Alice");
    expect(name).toHaveValue("Alice");
  });

  it("types correctly into all fields", async () => {
    const fields = setup();
    await fillForm(fields);
    expect(fields.name).toHaveValue("Alice");
    expect(fields.email).toHaveValue("alice@test.com");
    expect(fields.password).toHaveValue("password1");
    expect(fields.confirm).toHaveValue("password1");
  });
});

describe("Register — validation", () => {
  it("shows error when name is too short", async () => {
    const user = userEvent.setup();
    const fields = setup();
    await user.type(fields.name, "A");
    await user.click(fields.submit);
    await waitFor(() => expect(screen.getByText("Мінімум 2 символи")).toBeInTheDocument());
  });

  it("shows error for invalid email", async () => {
    // fireEvent.submit bypasses HTML5 native email validation in happy-dom
    const { name, email } = setup();
    fireEvent.change(name,  { target: { value: "Alice" } });
    fireEvent.change(email, { target: { value: "not-an-email" } });
    const form = email.closest("form");
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByText("Невірний email")).toBeInTheDocument());
  });

  it("shows error when passwords don't match", async () => {
    const user = userEvent.setup();
    const fields = setup();
    await user.type(fields.name, "Alice");
    await user.type(fields.email, "alice@test.com");
    await user.type(fields.password, "password1");
    await user.type(fields.confirm, "password2");
    await user.click(fields.submit);
    await waitFor(() =>
      expect(screen.getByText("Паролі не співпадають")).toBeInTheDocument()
    );
  });

  it("shows error when password too short", async () => {
    const user = userEvent.setup();
    const fields = setup();
    await user.type(fields.name, "Alice");
    await user.type(fields.email, "alice@test.com");
    await user.type(fields.password, "123");
    await user.type(fields.confirm, "123");
    await user.click(fields.submit);
    await waitFor(() =>
      expect(screen.getByText("Мінімум 6 символів")).toBeInTheDocument()
    );
  });

  it("does not call register when validation fails", async () => {
    const registerImpl = vi.fn();
    const fields = setup(registerImpl);
    const user = userEvent.setup();
    await user.click(fields.submit);
    expect(registerImpl).not.toHaveBeenCalled();
  });
});

describe("Register — successful submit", () => {
  it("calls register with trimmed name, email, and password", async () => {
    const registerImpl = vi.fn().mockResolvedValue({});
    const fields = setup(registerImpl);
    await fillForm(fields);
    const user = userEvent.setup();
    await user.click(fields.submit);
    await waitFor(() =>
      expect(registerImpl).toHaveBeenCalledWith("Alice", "alice@test.com", "password1")
    );
  });

  it("shows api error on server failure", async () => {
    const registerImpl = vi.fn().mockRejectedValue({
      response: { data: { message: "Email вже існує" } },
    });
    const fields = setup(registerImpl);
    await fillForm(fields);
    const user = userEvent.setup();
    await user.click(fields.submit);
    await waitFor(() =>
      expect(screen.getByText("Email вже існує")).toBeInTheDocument()
    );
  });
});

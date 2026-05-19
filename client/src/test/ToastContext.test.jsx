import { describe, it, expect, vi } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { ToastProvider, useToast } from "../context/ToastContext";

function Trigger({ message, type }) {
  const { show } = useToast();
  return <button onClick={() => show(message, type)}>show</button>;
}

function setup(message = "Hello", type = "success") {
  return render(
    <ToastProvider>
      <Trigger message={message} type={type} />
    </ToastProvider>
  );
}

describe("ToastContext", () => {
  it("shows a success toast on click", async () => {
    const { getByRole } = setup("Done!", "success");
    await act(async () => { getByRole("button").click(); });
    expect(screen.getByText("Done!")).toBeInTheDocument();
  });

  it("shows an error toast", async () => {
    const { getByRole } = setup("Fail!", "error");
    await act(async () => { getByRole("button").click(); });
    expect(screen.getByText("Fail!")).toBeInTheDocument();
  });

  it("shows an info toast", async () => {
    const { getByRole } = setup("Info", "info");
    await act(async () => { getByRole("button").click(); });
    expect(screen.getByText("Info")).toBeInTheDocument();
  });

  it("auto-dismisses after 3 seconds", async () => {
    vi.useFakeTimers();
    const { getByRole } = setup("Bye!");
    await act(async () => { getByRole("button").click(); });
    expect(screen.getByText("Bye!")).toBeInTheDocument();
    await act(async () => { vi.advanceTimersByTime(3100); });
    expect(screen.queryByText("Bye!")).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it("throws when useToast used outside provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Trigger message="x" />)).toThrow();
    spy.mockRestore();
  });
});

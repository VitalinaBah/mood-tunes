import "@testing-library/jest-dom";

// Stub CSS variables (jsdom doesn't support them)
Object.defineProperty(window, "CSS", { value: null });

// Silence console.error noise in tests (e.g. React prop-type warnings)
const _error = console.error.bind(console);
beforeAll(() => {
  console.error = (...args) => {
    if (typeof args[0] === "string" && args[0].includes("Warning:")) return;
    _error(...args);
  };
});
afterAll(() => {
  console.error = _error;
});

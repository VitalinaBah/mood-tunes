import { describe, it, expect, vi, beforeAll } from "vitest";
import jwt from "jsonwebtoken";

// Set the env secret before importing the middleware
process.env.JWT_SECRET = "test-secret-key";

const { default: authMiddleware } = await import("../middleware/authMiddleware.js");

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeRes() {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json   = (data)  => { res.body = data; return res; };
  return res;
}

function makeToken(payload, secret = "test-secret-key") {
  return jwt.sign(payload, secret, { expiresIn: "1h" });
}

describe("authMiddleware", () => {
  it("returns 401 when no Authorization header", () => {
    const req = { headers: {} };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 when header does not start with 'Bearer '", () => {
    const req = { headers: { authorization: "Token abc" } };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(res.statusCode).toBe(401);
  });

  it("returns 401 for an invalid token", () => {
    const req = { headers: { authorization: "Bearer bad.token.here" } };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/недійсний|прострочений/i);
  });

  it("returns 401 for token signed with wrong secret", () => {
    const token = makeToken({ id: "u1", role: "user" }, "wrong-secret");
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(res.statusCode).toBe(401);
  });

  it("calls next() and sets req.user for a valid user token", () => {
    const token = makeToken({ id: "user-id-1", role: "user" });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toEqual({ id: "user-id-1", role: "user" });
  });

  it("calls next() and sets req.user for a valid admin token", () => {
    const token = makeToken({ id: "admin-id-1", role: "admin" });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toEqual({ id: "admin-id-1", role: "admin" });
  });

  it("defaults role to 'user' when token has no role field", () => {
    const token = makeToken({ id: "u2" }); // no role
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.user.role).toBe("user");
  });

  it("returns 401 for an expired token", async () => {
    const token = jwt.sign({ id: "u3", role: "user" }, "test-secret-key", { expiresIn: "0s" });
    await new Promise(r => setTimeout(r, 10)); // ensure it's expired
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });
});

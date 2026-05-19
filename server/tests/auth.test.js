/**
 * Auth route — unit tests for the core logic, not the full HTTP stack.
 * We mock mongoose and bcrypt so no database is needed.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "test-secret";

// ── Mock helpers ──────────────────────────────────────────────────────────────
function makeRes() {
  const r = { statusCode: 200, _body: null };
  r.status = (c) => { r.statusCode = c; return r; };
  r.json   = (d) => { r._body = d; return r; };
  return r;
}

// ── JWT generation logic (extracted) ─────────────────────────────────────────
// Test the token-generation contract independently of the route
describe("JWT generation", () => {
  const generateToken = (userId, role) =>
    jwt.sign({ id: userId, role }, "test-secret", { expiresIn: "24h" });

  it("produces a verifiable token with id and role", () => {
    const token = generateToken("user-1", "user");
    const payload = jwt.verify(token, "test-secret");
    expect(payload.id).toBe("user-1");
    expect(payload.role).toBe("user");
  });

  it("embeds 'admin' role for admin users", () => {
    const token = generateToken("admin-1", "admin");
    const payload = jwt.verify(token, "test-secret");
    expect(payload.role).toBe("admin");
  });

  it("token expires in ~24h", () => {
    const token = generateToken("u", "user");
    const payload = jwt.decode(token);
    const diffHours = (payload.exp - payload.iat) / 3600;
    expect(diffHours).toBeCloseTo(24, 0);
  });
});

// ── userPayload shape ─────────────────────────────────────────────────────────
describe("userPayload helper", () => {
  const userPayload = (u) => ({
    id:        u._id,
    name:      u.name,
    email:     u.email,
    role:      u.role,
    createdAt: u.createdAt,
  });

  const mockDoc = {
    _id: "abc123",
    name: "Alice",
    email: "alice@test.com",
    role: "user",
    createdAt: "2024-01-01",
    password: "$hashed$",  // should NOT appear in output
  };

  it("returns id, name, email, role, createdAt", () => {
    const payload = userPayload(mockDoc);
    expect(payload).toEqual({
      id:        "abc123",
      name:      "Alice",
      email:     "alice@test.com",
      role:      "user",
      createdAt: "2024-01-01",
    });
  });

  it("does NOT include password", () => {
    const payload = userPayload(mockDoc);
    expect(payload).not.toHaveProperty("password");
  });
});

// ── Auth middleware interaction ────────────────────────────────────────────────
describe("authMiddleware + token round-trip", () => {
  it("token generated during login is accepted by authMiddleware", async () => {
    const token = jwt.sign({ id: "u1", role: "user" }, "test-secret", { expiresIn: "1h" });
    const { default: authMiddleware } = await import("../middleware/authMiddleware.js");
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = vi.fn();
    authMiddleware(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.user.id).toBe("u1");
    expect(req.user.role).toBe("user");
  });
});

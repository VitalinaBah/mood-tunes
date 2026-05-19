import { describe, it, expect, vi } from "vitest";
import adminMiddleware from "../middleware/adminMiddleware.js";

function makeRes() {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json   = (data)  => { res.body = data; return res; };
  return res;
}

describe("adminMiddleware", () => {
  it("calls next() when req.user.role === 'admin'", () => {
    const req  = { user: { id: "u1", role: "admin" } };
    const res  = makeRes();
    const next = vi.fn();
    adminMiddleware(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(res.statusCode).toBe(200);
  });

  it("returns 403 when req.user.role === 'user'", () => {
    const req  = { user: { id: "u2", role: "user" } };
    const res  = makeRes();
    const next = vi.fn();
    adminMiddleware(req, res, next);
    expect(res.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
    expect(res.body.message).toMatch(/заборонено|адміністратора/i);
  });

  it("returns 403 when req.user is undefined", () => {
    const req  = {};
    const res  = makeRes();
    const next = vi.fn();
    adminMiddleware(req, res, next);
    expect(res.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 403 when role is an empty string", () => {
    const req  = { user: { id: "u3", role: "" } };
    const res  = makeRes();
    const next = vi.fn();
    adminMiddleware(req, res, next);
    expect(res.statusCode).toBe(403);
  });

  it("returns 403 when role is null", () => {
    const req  = { user: { id: "u4", role: null } };
    const res  = makeRes();
    const next = vi.fn();
    adminMiddleware(req, res, next);
    expect(res.statusCode).toBe(403);
  });
});

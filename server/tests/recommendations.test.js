import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the service and auth middleware before importing the router
vi.mock("../services/lastfmService.js", () => ({
  getTracksByMood: vi.fn(),
}));
vi.mock("../middleware/authMiddleware.js", () => ({
  default: (req, _res, next) => { req.user = { id: "u1", role: "user" }; next(); },
}));

import express from "express";
import request from "express";
import { getTracksByMood } from "../services/lastfmService.js";
import recommendationsRouter from "../routes/recommendations.js";

// Lightweight express app for testing
function makeApp() {
  const app = express();
  app.use(express.json());
  app.use("/recommendations", recommendationsRouter);
  return app;
}

// Minimal HTTP test helper (no supertest dependency needed)
async function hit(app, path) {
  return new Promise((resolve) => {
    const res = { statusCode: 200, headers: {}, body: "" };
    // Use Node's http.createServer approach via express's handle method
    const req = Object.assign(Object.create(null), {
      method: "GET",
      url: path,
      headers: { authorization: "Bearer fake" },
      socket: { remoteAddress: "127.0.0.1" },
    });
    // Simpler: use express's request handler directly via fake req/res
    resolve(null); // placeholder — see below
  });
}

// Because supertest isn't available, we'll exercise the route handler logic
// directly by simulating req/res objects (integration-lite style).
function makeReq(mood, page) {
  return {
    params: { mood },
    query: page !== undefined ? { page: String(page) } : {},
    user: { id: "u1", role: "user" },
  };
}
function makeRes() {
  const r = { statusCode: 200, _body: null };
  r.status = (c) => { r.statusCode = c; return r; };
  r.json   = (d) => { r._body = d; return r; };
  return r;
}

// Import and unwrap the actual handler from the router
// The router has a single GET /:mood handler — we pull it from the stack
let handler;
beforeEach(async () => {
  vi.resetModules();
  vi.mock("../services/lastfmService.js", () => ({ getTracksByMood: vi.fn() }));
  vi.mock("../middleware/authMiddleware.js", () => ({
    default: (_req, _res, next) => next(),
  }));
  const mod = await import("../routes/recommendations.js");
  // The router stack: [authMiddleware layer, GET /:mood layer]
  // We grab the route handler from the last layer
  const router = mod.default;
  const layer  = router.stack.find(l => l.route);
  handler      = layer.route.stack.at(-1).handle;
});

describe("recommendations route — validation", () => {
  it("returns 400 for an invalid mood", async () => {
    const res = makeRes();
    await handler(makeReq("disco"), res, vi.fn());
    expect(res.statusCode).toBe(400);
    expect(res._body.message).toMatch(/невірний настрій/i);
  });

  it("accepts all six valid moods without error", async () => {
    const { getTracksByMood } = await import("../services/lastfmService.js");
    getTracksByMood.mockResolvedValue([{ trackId: "t1", trackName: "S", artist: "A", imageUrl: "", url: "" }]);
    for (const mood of ["happy", "sad", "energetic", "relaxed", "angry", "romantic"]) {
      const res = makeRes();
      await handler(makeReq(mood), res, vi.fn());
      expect(res.statusCode).toBe(200);
    }
  });
});

describe("recommendations route — service integration", () => {
  it("returns 404 when service returns empty array", async () => {
    const { getTracksByMood } = await import("../services/lastfmService.js");
    getTracksByMood.mockResolvedValue([]);
    const res = makeRes();
    await handler(makeReq("happy"), res, vi.fn());
    expect(res.statusCode).toBe(404);
  });

  it("returns tracks from service on success", async () => {
    const { getTracksByMood } = await import("../services/lastfmService.js");
    const tracks = [{ trackId: "t1", trackName: "Happy", artist: "PW", imageUrl: "", url: "" }];
    getTracksByMood.mockResolvedValue(tracks);
    const res = makeRes();
    await handler(makeReq("happy"), res, vi.fn());
    expect(res.statusCode).toBe(200);
    expect(res._body.tracks).toEqual(tracks);
    expect(res._body.mood).toBe("happy");
  });

  it("returns 500 on unexpected service error", async () => {
    const { getTracksByMood } = await import("../services/lastfmService.js");
    getTracksByMood.mockRejectedValue(new Error("Last.fm down"));
    const res = makeRes();
    await handler(makeReq("happy"), res, vi.fn());
    expect(res.statusCode).toBe(500);
  });

  it("parses page query param and passes it to the service", async () => {
    const { getTracksByMood } = await import("../services/lastfmService.js");
    getTracksByMood.mockResolvedValue([{ trackId: "t1", trackName: "S", artist: "A", imageUrl: "", url: "" }]);
    const res = makeRes();
    await handler(makeReq("happy", 3), res, vi.fn());
    expect(getTracksByMood).toHaveBeenCalledWith("happy", 15, 3);
  });

  it("defaults to page=1 when no page param", async () => {
    const { getTracksByMood } = await import("../services/lastfmService.js");
    getTracksByMood.mockResolvedValue([{ trackId: "t1", trackName: "S", artist: "A", imageUrl: "", url: "" }]);
    const res = makeRes();
    await handler(makeReq("happy"), res, vi.fn());
    expect(getTracksByMood).toHaveBeenCalledWith("happy", 15, 1);
  });
});

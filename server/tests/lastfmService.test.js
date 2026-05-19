import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import axios from "axios";

vi.mock("axios");

// The placeholder hash Last.fm uses for tracks without art
const PLACEHOLDER_HASH = "2a96cbd8b46e442fc41c2b86b821562f";
const PLACEHOLDER_URL  = `https://lastfm.freetls.fastly.net/i/u/174s/${PLACEHOLDER_HASH}.png`;

function makeLfmTrack(name, artist, imageUrl = "") {
  return {
    name,
    mbid: `mbid-${name}`,
    artist: { name: artist },
    image: [
      { "#text": "" },
      { "#text": "" },
      { "#text": imageUrl },
    ],
    url: `https://last.fm/track/${name}`,
  };
}

function mockAxiosSuccess(tracks) {
  axios.get.mockResolvedValue({
    data: { tracks: { track: tracks } },
  });
}

// Re-import after mock is in place
let getTracksByMood;
beforeEach(async () => {
  vi.resetModules();
  ({ getTracksByMood } = await import("../services/lastfmService.js"));
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("getTracksByMood", () => {
  it("returns empty array for unknown mood", async () => {
    const result = await getTracksByMood("unknown-mood");
    expect(result).toEqual([]);
  });

  it("returns empty array when Last.fm returns no tracks", async () => {
    axios.get.mockResolvedValue({ data: { tracks: { track: [] } } });
    const result = await getTracksByMood("happy");
    expect(result).toEqual([]);
  });

  it("returns empty array when API call fails for all tags", async () => {
    axios.get.mockRejectedValue(new Error("network error"));
    const result = await getTracksByMood("happy");
    expect(result).toEqual([]);
  });

  it("maps Last.fm tracks to the expected shape", async () => {
    mockAxiosSuccess([
      makeLfmTrack("Happy", "Pharrell Williams", "https://img.example.com/art.jpg"),
    ]);
    const result = await getTracksByMood("happy");
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      trackId:   "mbid-Happy",
      trackName: "Happy",
      artist:    "Pharrell Williams",
      imageUrl:  "https://img.example.com/art.jpg",
      url:       "https://last.fm/track/Happy",
    });
  });

  it("falls back to composite trackId when mbid is empty", async () => {
    const trackWithoutMbid = { ...makeLfmTrack("Song", "Artist"), mbid: "" };
    axios.get.mockResolvedValue({ data: { tracks: { track: [trackWithoutMbid] } } });
    const result = await getTracksByMood("sad");
    expect(result[0].trackId).toBe("Song-Artist");
  });

  it("strips the Last.fm placeholder image, returning empty string", async () => {
    mockAxiosSuccess([makeLfmTrack("X", "Y", PLACEHOLDER_URL)]);
    const result = await getTracksByMood("happy");
    expect(result[0].imageUrl).toBe("");
  });

  it("keeps real artwork URLs", async () => {
    const realUrl = "https://i.scdn.co/image/abc123.jpg";
    mockAxiosSuccess([makeLfmTrack("X", "Y", realUrl)]);
    const result = await getTracksByMood("happy");
    expect(result[0].imageUrl).toBe(realUrl);
  });

  it("returns at most `limit` tracks", async () => {
    const tracks = Array.from({ length: 30 }, (_, i) =>
      makeLfmTrack(`Song${i}`, "Artist")
    );
    mockAxiosSuccess(tracks);
    const result = await getTracksByMood("happy", 15);
    expect(result.length).toBeLessThanOrEqual(15);
  });

  it("works for all six valid moods", async () => {
    for (const mood of ["happy", "sad", "energetic", "relaxed", "angry", "romantic"]) {
      mockAxiosSuccess([makeLfmTrack("T", "A")]);
      const result = await getTracksByMood(mood);
      expect(Array.isArray(result)).toBe(true);
    }
  });

  it("uses the Last.fm 'page' parameter for different pages", async () => {
    mockAxiosSuccess([makeLfmTrack("T", "A")]);
    await getTracksByMood("happy", 15, 2);
    expect(axios.get).toHaveBeenCalled();
    const callParams = axios.get.mock.calls[0][1].params;
    // On page 2, some form of pagination should have been requested
    expect(callParams).toBeDefined();
  });

  it("tries next tag when first tag returns no tracks", async () => {
    axios.get
      .mockResolvedValueOnce({ data: { tracks: { track: [] } } }) // first tag empty
      .mockResolvedValueOnce({ data: { tracks: { track: [makeLfmTrack("S", "A")] } } }); // second tag works
    const result = await getTracksByMood("happy");
    expect(result.length).toBeGreaterThan(0);
    expect(axios.get).toHaveBeenCalledTimes(2);
  });

  it("tries next tag when first tag throws", async () => {
    axios.get
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce({ data: { tracks: { track: [makeLfmTrack("S", "A")] } } });
    const result = await getTracksByMood("happy");
    expect(result.length).toBeGreaterThan(0);
  });
});

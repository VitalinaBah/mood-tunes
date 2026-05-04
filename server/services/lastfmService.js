import axios from "axios";

const LASTFM_BASE = "http://ws.audioscrobbler.com/2.0/";

const MOOD_TAGS = {
  happy:     ["happy", "feel-good", "upbeat"],
  sad:       ["sad", "melancholy", "heartbreak"],
  energetic: ["energetic", "workout", "party"],
  relaxed:   ["chill", "relaxing", "lo-fi"],
  angry:     ["aggressive", "angry", "metal"],
  romantic:  ["romantic", "love songs", "soul"],
};

/**
 * Fisher-Yates in-place shuffle — returns the array itself.
 */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Get tracks for a mood. `page` rotates through Last.fm pages so repeat
 * clicks on "Refresh" genuinely return different songs.
 *
 * Strategy:
 *  - fetch a pool of `limit * 2` tracks from Last.fm (or 2 pages worth)
 *  - shuffle the pool client-side
 *  - return the first `limit` unique tracks
 *  - if one tag fails, try the next one in the list
 */
export async function getTracksByMood(mood, limit = 15, page = 1) {
  const tags = MOOD_TAGS[mood];
  if (!tags) return [];

  // Rotate through tags on each page to maximise variety:
  //   page 1 → tag[0], page 2 → tag[1], page 3 → tag[2], page 4 → tag[0] …
  const tagIndex = (page - 1) % tags.length;
  const lastfmPage = Math.ceil(page / tags.length); // advance the Last.fm page too

  const orderedTags = [
    tags[tagIndex],
    ...tags.filter((_, i) => i !== tagIndex),
  ];

  // Спробуємо перший тег, при невдачі — наступний
  for (const tag of orderedTags) {
    try {
      const response = await axios.get(LASTFM_BASE, {
        params: {
          method: "tag.gettoptracks",
          tag,
          api_key: process.env.LASTFM_API_KEY,
          format: "json",
          limit: limit * 2,   // fetch a larger pool so shuffle is effective
          page: lastfmPage,
        },
        timeout: 8000,
      });

      const rawTracks = response.data?.tracks?.track;
      if (!rawTracks || !Array.isArray(rawTracks) || rawTracks.length === 0) {
        continue;
      }

      // Last.fm returns a white-star placeholder for tracks without cover art.
      // Filter it out so TrackCard shows the fallback Music icon instead.
      const LASTFM_PLACEHOLDER = "2a96cbd8b46e442fc41c2b86b821562f";

      const mapped = rawTracks.map((track) => {
        const raw = track.image?.[2]?.["#text"] || "";
        const imageUrl = raw.includes(LASTFM_PLACEHOLDER) ? "" : raw;
        return {
          trackId:   track.mbid || `${track.name}-${track.artist.name}`,
          trackName: track.name,
          artist:    track.artist.name,
          imageUrl,
          url:       track.url || "",
        };
      });

      // Shuffle for variety, then return exactly `limit` tracks
      return shuffle(mapped).slice(0, limit);
    } catch (err) {
      console.error(`Last.fm помилка для тегу "${tag}":`, err.message);
    }
  }

  console.warn(`Не вдалося отримати треки для настрою: ${mood}`);
  return [];
}

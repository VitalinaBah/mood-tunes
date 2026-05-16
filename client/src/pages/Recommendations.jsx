import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { recommendationsAPI, reactionsAPI } from "../api/axios";
import TrackCard from "../components/TrackCard";
import { MOODS } from "./Mood";
import { useToast } from "../context/ToastContext";
import { RefreshCw, Music2, ArrowLeft } from "lucide-react";

export default function Recommendations() {
  const navigate = useNavigate();
  const { show } = useToast();
  const [session, setSession]   = useState(null);
  const [tracks, setTracks]     = useState([]);
  const [reactions, setReactions] = useState({});
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [page, setPage]         = useState(1);

  const load = async (mood, currentPage) => {
    setLoading(true);
    setError("");
    try {
      const raw = localStorage.getItem("moodSession");
      if (!raw) { navigate("/mood"); return; }
      const s = JSON.parse(raw);
      setSession(s);
      const targetMood = mood || s.mood;

      const [tRes, rRes] = await Promise.all([
        recommendationsAPI.getByMood(targetMood, currentPage),
        reactionsAPI.getLiked(),
      ]);

      const ts = tRes.data?.tracks || tRes.data || [];
      setTracks(Array.isArray(ts) ? ts : []);

      const list = rRes.data?.reactions || rRes.data || [];
      const map = {};
      (Array.isArray(list) ? list : []).forEach(r => {
        const tid = r.trackId || r.track?.trackId;
        if (tid) map[tid] = { reactionId: r._id || r.id, type: r.reaction || r.type || "like" };
      });
      setReactions(map);
    } catch (err) {
      setError(err?.response?.data?.message || "Не вдалося завантажити рекомендації");
    } finally {
      setLoading(false);
    }
  };

  // Initial load — page 1
  useEffect(() => { load(null, 1); }, []); // eslint-disable-line

  const handleRefresh = () => {
    const next = page + 1;
    setPage(next);
    load(session?.mood, next);
    show("Оновлюємо список...");
  };

  const handleReact = async (track, type) => {
    const tid = track.trackId;
    const existing = reactions[tid];
    try {
      if (existing && existing.type === type) {
        await reactionsAPI.deleteReaction(existing.reactionId);
        setReactions(r => { const n = { ...r }; delete n[tid]; return n; });
        show(type === "like" ? "Прибрано з улюблених" : "Реакцію видалено");
      } else {
        if (existing) await reactionsAPI.deleteReaction(existing.reactionId);
        const res = await reactionsAPI.addReaction({
          trackId: track.trackId,
          trackName: track.trackName,
          artist: track.artist,
          imageUrl: track.imageUrl,
          url: track.url,
          sessionId: session?.sessionId,
          mood: session?.mood,
          reaction: type,
        });
        const newId = res.data?._id || res.data?.id || res.data?.reaction?._id;
        setReactions(r => ({ ...r, [tid]: { reactionId: newId, type } }));
        show(type === "like" ? "Додано до улюблених" : "Не сподобалось");
      }
    } catch (err) {
      show(err?.response?.data?.message || "Помилка", "error");
    }
  };

  const moodMeta = MOODS.find(m => m.id === session?.mood);

  return (
    <div style={{ minHeight: "100vh", background: "transparent", paddingTop: 48 }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 24px 48px" }}>

        {/* Header */}
        <div style={{
          display: "flex", alignItems: "flex-start", justifyContent: "space-between",
          gap: 16, marginBottom: 28,
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <Link
                to="/mood"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 4,
                  fontSize: 12, color: "var(--text-3)",
                  textDecoration: "none",
                  transition: "color 0.12s",
                }}
                onMouseEnter={e => (e.currentTarget.style.color = "var(--text-2)")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--text-3)")}
              >
                <ArrowLeft size={12} /> Назад до настроїв
              </Link>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {moodMeta && (
                <div style={{
                  width: 8, height: 8,
                  borderRadius: "50%",
                  background: moodMeta.color,
                  flexShrink: 0,
                }} />
              )}
              <h1 style={{
                margin: 0,
                fontSize: 20, fontWeight: 700,
                color: "var(--text)", letterSpacing: "-0.02em",
              }}>
                {moodMeta ? `${moodMeta.emoji} ${moodMeta.label}` : session?.mood}
              </h1>
              {!loading && tracks.length > 0 && (
                <span style={{
                  fontSize: 11, fontWeight: 600,
                  padding: "2px 7px", borderRadius: 3,
                  background: "var(--raised)",
                  border: "1px solid var(--border)",
                  color: "var(--text-3)",
                  letterSpacing: "0.02em",
                }}>
                  {tracks.length} треків
                </span>
              )}
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-2)" }}>
              Треки підібрані під твій настрій
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            title="Оновити — показати інші треки"
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 12px",
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "transparent",
              color: "var(--text-2)",
              fontSize: 12, fontWeight: 500,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.5 : 1,
              flexShrink: 0,
            }}
          >
            <RefreshCw size={13} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
            Оновити
          </button>
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: 62,
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 7,
                  animation: "pulse 1.5s ease-in-out infinite",
                  animationDelay: `${i * 0.07}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div style={{
            padding: "20px 20px",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderLeft: "3px solid var(--red)",
            borderRadius: 7,
          }}>
            <p style={{ margin: 0, marginBottom: 12, fontSize: 14, color: "var(--text-2)" }}>{error}</p>
            <button onClick={() => load(session?.mood, page)} className="btn-ghost" style={{ fontSize: 13 }}>
              Спробувати знову
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && tracks.length === 0 && (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            gap: 12, padding: "56px 24px",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            textAlign: "center",
          }}>
            <div style={{
              width: 44, height: 44,
              background: "var(--raised)",
              border: "1px solid var(--border)",
              borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Music2 size={20} color="var(--text-3)" />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>
                Рекомендацій немає
              </div>
              <div style={{ fontSize: 13, color: "var(--text-2)" }}>
                Спробуй інший настрій або оновити список
              </div>
            </div>
            <Link to="/mood" className="btn-ghost" style={{ marginTop: 4, fontSize: 13 }}>
              Змінити настрій
            </Link>
          </div>
        )}

        {/* Track list */}
        {!loading && !error && tracks.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {tracks.map(t => (
              <TrackCard
                key={t.trackId}
                track={t}
                reaction={reactions[t.trackId]?.type || null}
                onReact={type => handleReact(t, type)}
              />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.45; } }
      `}</style>
    </div>
  );
}

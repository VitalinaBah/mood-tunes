import { useEffect, useState } from "react";
import { Heart, History, Trash2, Clock, Music2, ExternalLink, BarChart2 } from "lucide-react";
import { moodAPI, reactionsAPI } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { MOODS } from "./Mood";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

function timeAgo(date) {
  const d = new Date(date);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60)      return "щойно";
  if (diff < 3600)    return `${Math.floor(diff / 60)} хв тому`;
  if (diff < 86400)   return `${Math.floor(diff / 3600)} год тому`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)} дн тому`;
  return d.toLocaleDateString("uk-UA");
}

function Skeleton({ height = 52 }) {
  return (
    <div style={{
      height,
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: 6,
      animation: "pulse 1.5s ease-in-out infinite",
    }} />
  );
}

function EmptyState({ icon: Icon, message, sub }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      gap: 10, padding: "40px 24px",
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: 8,
      textAlign: "center",
    }}>
      <div style={{
        width: 36, height: 36,
        background: "var(--raised)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon size={16} color="var(--text-3)" />
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>{message}</div>
        {sub && <div style={{ fontSize: 12, color: "var(--text-3)" }}>{sub}</div>}
      </div>
    </div>
  );
}

function SectionHeader({ title, count }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      marginBottom: 12,
      paddingBottom: 12,
      borderBottom: "1px solid var(--border)",
    }}>
      <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.01em" }}>
        {title}
      </h2>
      {count !== undefined && (
        <span style={{
          fontSize: 11, fontWeight: 600,
          padding: "1px 6px", borderRadius: 3,
          background: "var(--raised)",
          border: "1px solid var(--border)",
          color: "var(--text-3)",
        }}>
          {count}
        </span>
      )}
    </div>
  );
}

// ── Custom recharts tooltip ───────────────────────────────────────────────────
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { name, value, color } = payload[0].payload;
  return (
    <div style={{
      padding: "8px 12px",
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: 6,
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      fontSize: 12,
    }}>
      <div style={{ fontWeight: 700, color, marginBottom: 2 }}>{name}</div>
      <div style={{ color: "var(--text-2)" }}>{value} {value === 1 ? "сесія" : value < 5 ? "сесії" : "сесій"}</div>
    </div>
  );
}

// ── Mood Statistics Panel ─────────────────────────────────────────────────────
function MoodStats({ history, liked, loading }) {
  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {[...Array(3)].map((_, i) => <Skeleton key={i} height={80} />)}
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <EmptyState
        icon={BarChart2}
        message="Немає даних для статистики"
        sub="Оберіть кілька настроїв, щоб побачити графік"
      />
    );
  }

  // Build mood frequency map
  const moodCounts = {};
  history.forEach(h => {
    moodCounts[h.mood] = (moodCounts[h.mood] || 0) + 1;
  });

  const chartData = MOODS
    .filter(m => moodCounts[m.id])
    .map(m => ({
      id:    m.id,
      name:  `${m.emoji} ${m.label}`,
      value: moodCounts[m.id],
      color: m.color,
    }))
    .sort((a, b) => b.value - a.value);

  // Most common mood
  const top = chartData[0];

  // Streak — consecutive days with any check-in
  const sessionDays = new Set(
    history.map(h => new Date(h.createdAt || Date.now()).toDateString())
  );
  const today = new Date();
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (sessionDays.has(d.toDateString())) streak++;
    else break;
  }

  // Liked per mood
  const likedByMood = {};
  liked.forEach(l => {
    if (l.mood) likedByMood[l.mood] = (likedByMood[l.mood] || 0) + 1;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }} className="stats-grid">
        {[
          {
            label: "Всього сесій",
            value: history.length,
            sub: "mood check-ins",
          },
          {
            label: "Серія днів",
            value: streak,
            sub: streak === 1 ? "день поспіль" : streak < 5 ? "дні поспіль" : "днів поспіль",
            highlight: streak >= 3,
          },
          {
            label: "Улюблений настрій",
            value: top ? top.name : "—",
            sub: top ? `${top.value} ${top.value === 1 ? "раз" : "разів"}` : "",
            small: true,
          },
        ].map(card => (
          <div
            key={card.label}
            style={{
              padding: "16px 18px",
              background: "var(--surface)",
              border: `1px solid ${card.highlight ? "var(--accent-border)" : "var(--border)"}`,
              borderRadius: 8,
              background: card.highlight ? "var(--accent-dim)" : "var(--surface)",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 8 }}>
              {card.label}
            </div>
            <div style={{ fontSize: card.small ? 15 : 24, fontWeight: 700, color: card.highlight ? "var(--accent)" : "var(--text)", letterSpacing: "-0.02em", lineHeight: 1.1 }}>
              {card.value}
            </div>
            {card.sub && (
              <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 3 }}>{card.sub}</div>
            )}
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div style={{
        padding: "20px 20px 12px",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", marginBottom: 16, letterSpacing: "-0.01em" }}>
          Розподіл настроїв
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData} barCategoryGap="30%" margin={{ top: 0, right: 0, left: -28, bottom: 0 }}>
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "var(--text-3)", fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 10, fill: "var(--text-3)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--raised)" }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {chartData.map(entry => (
                <Cell key={entry.id} fill={entry.color} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Liked per mood breakdown */}
      {Object.keys(likedByMood).length > 0 && (
        <div style={{
          padding: "16px 20px",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 8,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", marginBottom: 12, letterSpacing: "-0.01em" }}>
            Лайки за настроєм
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {MOODS.filter(m => likedByMood[m.id]).map(m => {
              const count = likedByMood[m.id];
              const maxCount = Math.max(...Object.values(likedByMood));
              const pct = Math.round((count / maxCount) * 100);
              return (
                <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 14, width: 20, flexShrink: 0 }}>{m.emoji}</span>
                  <div style={{ flex: 1, height: 6, background: "var(--raised)", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{
                      width: `${pct}%`, height: "100%",
                      background: m.color, borderRadius: 3,
                      transition: "width 0.4s ease",
                    }} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-2)", width: 24, textAlign: "right", flexShrink: 0 }}>
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 540px) {
          .stats-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const { show } = useToast();
  const [history, setHistory] = useState([]);
  const [liked, setLiked]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState("liked"); // "liked" | "history" | "stats"

  const load = async () => {
    setLoading(true);
    try {
      const [hRes, lRes] = await Promise.all([moodAPI.getHistory(), reactionsAPI.getLiked()]);
      setHistory(hRes.data?.history || hRes.data || []);
      setLiked(lRes.data?.reactions || lRes.data || []);
    } catch {
      show("Не вдалося завантажити дані", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const removeLike = async id => {
    try {
      await reactionsAPI.deleteReaction(id);
      setLiked(l => l.filter(x => (x._id || x.id) !== id));
      show("Видалено з улюблених");
    } catch {
      show("Помилка видалення", "error");
    }
  };

  const [confirmId, setConfirmId] = useState(null);

  const removeSession = async id => {
    if (confirmId !== id) {
      // First click: ask for confirmation
      setConfirmId(id);
      setTimeout(() => setConfirmId(null), 3000); // auto-cancel
      return;
    }
    // Second click: confirmed
    setConfirmId(null);
    try {
      await moodAPI.deleteSession(id);
      setHistory(h => h.filter(x => (x._id || x.id) !== id));
      show("Сесію видалено");
    } catch {
      show("Помилка видалення", "error");
    }
  };

  const name    = user?.name || "User";
  const initial = name.charAt(0).toUpperCase();
  const joined  = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("uk-UA") : "—";

  return (
    <div style={{ minHeight: "100vh", background: "transparent", paddingTop: 48 }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 24px 48px" }}>

        {/* ── User card ─────────────────────────────────────── */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "20px 24px",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          marginBottom: 24,
        }}>
          {/* Avatar */}
          <div style={{
            width: 48, height: 48,
            background: "var(--accent)",
            borderRadius: 10,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 700,
            color: "white",
            flexShrink: 0,
            letterSpacing: "-0.01em",
          }}>
            {initial}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.01em" }}>
              {name}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>
              {user?.email}
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: "flex",
            gap: 0,
            borderLeft: "1px solid var(--border)",
            paddingLeft: 20,
            flexShrink: 0,
          }}>
            {[
              { value: loading ? "—" : history.length, label: "сесій" },
              { value: loading ? "—" : liked.length,   label: "лайків" },
            ].map((s, i) => (
              <div
                key={s.label}
                style={{
                  padding: "0 16px",
                  borderLeft: i > 0 ? "1px solid var(--border)" : "none",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em" }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 1, textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 600 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Tab bar ───────────────────────────────────────── */}
        <div style={{
          display: "flex",
          borderBottom: "1px solid var(--border)",
          marginBottom: 20,
          gap: 0,
        }}>
          {[
            { id: "liked",   label: "Улюблені треки", count: liked.length },
            { id: "history", label: "Історія",         count: history.length },
            { id: "stats",   label: "Статистика",      count: null },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "10px 16px",
                border: "none",
                background: "transparent",
                fontSize: 13, fontWeight: 600,
                color: tab === t.id ? "var(--text)" : "var(--text-3)",
                cursor: "pointer",
                borderBottom: tab === t.id ? "2px solid var(--accent)" : "2px solid transparent",
                marginBottom: -1,
                transition: "color 0.12s",
              }}
            >
              {t.label}
              {!loading && t.count > 0 && (
                <span style={{
                  fontSize: 10, fontWeight: 700,
                  padding: "1px 5px", borderRadius: 3,
                  background: tab === t.id ? "var(--accent-dim)" : "var(--raised)",
                  color: tab === t.id ? "var(--accent-light)" : "var(--text-3)",
                  border: `1px solid ${tab === t.id ? "var(--accent-border)" : "var(--border)"}`,
                }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Liked tracks ──────────────────────────────────── */}
        {tab === "liked" && (
          <>
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {[...Array(4)].map((_, i) => <Skeleton key={i} />)}
              </div>
            ) : liked.length === 0 ? (
              <EmptyState icon={Heart} message="Немає улюблених треків" sub="Лайкай треки на сторінці рекомендацій" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 1, background: "var(--border)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
                {liked.map((r, idx) => {
                  const id = r._id || r.id;
                  return (
                    <div
                      key={id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "10px 14px",
                        background: "var(--surface)",
                        transition: "background 0.1s",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--raised)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "var(--surface)")}
                    >
                      {/* Rank */}
                      <span style={{ fontSize: 11, color: "var(--text-3)", fontWeight: 600, width: 20, textAlign: "right", flexShrink: 0 }}>
                        {idx + 1}
                      </span>

                      {/* Art */}
                      <div style={{
                        width: 36, height: 36,
                        borderRadius: 4,
                        overflow: "hidden",
                        background: "var(--raised)",
                        border: "1px solid var(--border)",
                        flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        {r.imageUrl
                          ? <img src={r.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          : <Music2 size={14} color="var(--text-3)" />}
                      </div>

                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>
                          {r.trackName}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 1 }}>
                          {r.artist}
                        </div>
                      </div>

                      {/* Mood badge */}
                      {r.mood && (() => {
                        const m = MOODS.find(x => x.id === r.mood);
                        return m ? (
                          <span style={{
                            fontSize: 11, fontWeight: 600,
                            padding: "2px 7px", borderRadius: 3,
                            background: `${m.color}15`,
                            color: m.color,
                            border: `1px solid ${m.color}28`,
                            flexShrink: 0,
                          }}>
                            {m.emoji} {m.label}
                          </span>
                        ) : null;
                      })()}

                      {/* Actions */}
                      <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                        {r.url && (
                          <a href={r.url} target="_blank" rel="noreferrer"
                            style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 5, color: "var(--text-3)", textDecoration: "none" }}
                            onMouseEnter={e => { e.currentTarget.style.color = "var(--text)"; e.currentTarget.style.background = "var(--overlay)"; }}
                            onMouseLeave={e => { e.currentTarget.style.color = "var(--text-3)"; e.currentTarget.style.background = "transparent"; }}
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                        <button
                          onClick={() => removeLike(id)}
                          title="Видалити"
                          style={{
                            display: "flex", alignItems: "center", justifyContent: "center",
                            width: 28, height: 28, borderRadius: 5,
                            border: "none", background: "transparent",
                            color: "var(--text-3)", cursor: "pointer",
                            transition: "color 0.12s, background 0.12s",
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = "var(--red)"; e.currentTarget.style.background = "var(--red-dim)"; }}
                          onMouseLeave={e => { e.currentTarget.style.color = "var(--text-3)"; e.currentTarget.style.background = "transparent"; }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ── Mood history ──────────────────────────────────── */}
        {tab === "history" && (
          <>
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {[...Array(4)].map((_, i) => <Skeleton key={i} />)}
              </div>
            ) : history.length === 0 ? (
              <EmptyState icon={Clock} message="Немає записів" sub="Оберіть настрій, щоб почати" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 1, background: "var(--border)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
                {history.map(h => {
                  const id   = h._id || h.id;
                  const meta = MOODS.find(m => m.id === h.mood);
                  return (
                    <div
                      key={id}
                      style={{
                        display: "flex", alignItems: "center", gap: 12,
                        padding: "11px 14px",
                        background: "var(--surface)",
                        transition: "background 0.1s",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--raised)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "var(--surface)")}
                    >
                      {/* Mood dot */}
                      <div style={{
                        width: 8, height: 8,
                        borderRadius: "50%",
                        background: meta?.color || "var(--text-3)",
                        flexShrink: 0,
                      }} />

                      {/* Emoji */}
                      <span style={{ fontSize: 18, flexShrink: 0 }}>{meta?.emoji || "🎵"}</span>

                      {/* Info */}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", letterSpacing: "-0.01em" }}>
                          {meta?.label || h.mood}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3 }}>
                          {/* Intensity pips */}
                          <div style={{ display: "flex", gap: 3 }}>
                            {[1, 2, 3, 4, 5].map(i => (
                              <div
                                key={i}
                                style={{
                                  width: 5, height: 5,
                                  borderRadius: 1,
                                  background: i <= (h.intensity || 0) ? (meta?.color || "var(--accent)") : "var(--border)",
                                  transition: "background 0.1s",
                                }}
                              />
                            ))}
                          </div>
                          <span style={{ fontSize: 11, color: "var(--text-3)" }}>
                            {timeAgo(h.createdAt || h.created_at || Date.now())}
                          </span>
                        </div>
                      </div>

                      {/* Delete — two-step confirmation */}
                      <button
                        onClick={() => removeSession(id)}
                        title={confirmId === id ? "Натисни знову, щоб підтвердити" : "Видалити"}
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "center",
                          width: confirmId === id ? "auto" : 28,
                          height: 28,
                          padding: confirmId === id ? "0 8px" : 0,
                          borderRadius: 5,
                          border: confirmId === id ? "1px solid rgba(220,38,38,0.3)" : "none",
                          background: confirmId === id ? "var(--red-dim)" : "transparent",
                          color: confirmId === id ? "var(--red)" : "var(--text-3)",
                          cursor: "pointer",
                          fontSize: 11, fontWeight: 600,
                          transition: "all 0.15s",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                        onMouseEnter={e => {
                          if (confirmId !== id) {
                            e.currentTarget.style.color = "var(--red)";
                            e.currentTarget.style.background = "var(--red-dim)";
                          }
                        }}
                        onMouseLeave={e => {
                          if (confirmId !== id) {
                            e.currentTarget.style.color = "var(--text-3)";
                            e.currentTarget.style.background = "transparent";
                          }
                        }}
                      >
                        {confirmId === id ? "Підтвердити?" : <Trash2 size={13} />}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ── Stats tab ─────────────────────────────────────── */}
        {tab === "stats" && (
          <MoodStats history={history} liked={liked} loading={loading} />
        )}
      </div>

      <style>{`
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.45; } }
      `}</style>
    </div>
  );
}

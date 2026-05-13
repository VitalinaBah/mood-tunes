import { Link } from "react-router-dom";
import { Headphones, Heart, History, ArrowRight, Music2 } from "lucide-react";

const MOOD_PREVIEW = [
  { label: "Щасливий",    emoji: "😊", color: "var(--mood-happy)" },
  { label: "Енергійний",  emoji: "⚡", color: "var(--mood-energetic)" },
  { label: "Розслаблений",emoji: "😌", color: "var(--mood-relaxed)" },
  { label: "Романтичний", emoji: "💕", color: "var(--mood-romantic)" },
  { label: "Сумний",      emoji: "😢", color: "var(--mood-sad)" },
  { label: "Злий",        emoji: "😠", color: "var(--mood-angry)" },
];

const FEATURES = [
  {
    icon: Headphones,
    title: "Персональні рекомендації",
    desc: "Алгоритм добирає треки через Last.fm API під твій поточний настрій — без шаблонних плейлистів.",
  },
  {
    icon: Heart,
    title: "Зберігай улюблені",
    desc: "Лайкай треки під час прослуховування. Всі збережені треки доступні в профілі.",
    border: true,
  },
  {
    icon: History,
    title: "Відстежуй настрої",
    desc: "Переглядай свою емоційну хронологію та знаходь патерни у власних слуханнях.",
    border: true,
  },
];

export default function Home() {
  return (
    <div style={{ background: "transparent", minHeight: "100vh", paddingTop: 48 }}>

      {/* ── Hero ──────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "72px 24px 56px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 56, alignItems: "start" }}
          className="home-grid">

          {/* Left */}
          <div>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "3px 10px",
              background: "var(--accent-dim)",
              border: "1px solid var(--accent-border)",
              borderRadius: 4,
              fontSize: 11, fontWeight: 600,
              color: "var(--accent-light)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              marginBottom: 20,
            }}>
              <Music2 size={10} /> Музична платформа
            </div>

            <h1 style={{
              fontSize: "clamp(32px, 4.5vw, 50px)",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "var(--text)",
              margin: 0,
              marginBottom: 16,
            }}>
              Музика під твій<br />настрій — зараз
            </h1>

            <p style={{
              fontSize: 15,
              color: "var(--text-2)",
              lineHeight: 1.65,
              margin: 0,
              marginBottom: 28,
              maxWidth: 420,
            }}>
              MoodTunes аналізує твій емоційний стан і підбирає треки,
              що звучать саме так, як ти себе почуваєш. Без реєстрації карток.
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Link
                to="/mood"
                className="btn-primary"
                style={{ gap: 8 }}
              >
                Обрати настрій <ArrowRight size={14} />
              </Link>
              <Link
                to="/profile"
                className="btn-ghost"
              >
                Мій профіль
              </Link>
            </div>

            {/* Stat row */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              marginTop: 36,
              paddingTop: 28,
              borderTop: "1px solid var(--border)",
            }}>
              {[
                { n: "6", label: "настроїв" },
                { n: "Last.fm", label: "API" },
                { n: "∞", label: "рекомендацій" },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em" }}>{s.n}</div>
                  <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 1, textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 600 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — mood picker preview */}
          <div style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            overflow: "hidden",
            marginTop: 8,
          }}>
            {/* Panel header */}
            <div style={{
              padding: "12px 16px",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}>
              <span className="label-caps">Обери настрій</span>
              <div style={{ display: "flex", gap: 5 }}>
                {["#ef4444","#f59e0b","#22c55e"].map(c => (
                  <div key={c} style={{ width: 8, height: 8, borderRadius: "50%", background: c, opacity: 0.6 }} />
                ))}
              </div>
            </div>

            {/* Mood grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "var(--border)" }}>
              {MOOD_PREVIEW.map((m, i) => (
                <div
                  key={m.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "13px 16px",
                    background: "var(--surface)",
                    cursor: "default",
                    borderLeft: i === 0 ? `3px solid ${m.color}` : "none",
                    position: "relative",
                  }}
                >
                  {i !== 0 && (
                    <div style={{
                      position: "absolute",
                      left: 0, top: "50%",
                      transform: "translateY(-50%)",
                      width: 3, height: "60%",
                      background: m.color,
                      borderRadius: "0 2px 2px 0",
                    }} />
                  )}
                  <span style={{ fontSize: 16, paddingLeft: 4 }}>{m.emoji}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>{m.label}</span>
                </div>
              ))}
            </div>

            {/* Faux track list */}
            <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
              <div className="label-caps" style={{ marginBottom: 10 }}>Рекомендації</div>
              {[
                { name: "Happy", artist: "Pharrell Williams" },
                { name: "Good as Hell", artist: "Lizzo" },
                { name: "Can't Stop the Feeling", artist: "Justin Timberlake" },
              ].map((t, i) => (
                <div
                  key={t.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "7px 0",
                    borderBottom: i < 2 ? "1px solid var(--border-s)" : "none",
                  }}
                >
                  <div style={{
                    width: 30, height: 30,
                    background: "var(--raised)",
                    border: "1px solid var(--border)",
                    borderRadius: 4,
                    flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Music2 size={12} color="var(--text-3)" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: "var(--text-3)" }}>{t.artist}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Divider ───────────────────────────────────────────── */}
      <div style={{ borderTop: "1px solid var(--border)" }} />

      {/* ── Features ──────────────────────────────────────────── */}
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}
          className="features-grid">
          {FEATURES.map(f => (
            <div
              key={f.title}
              style={{
                padding: "32px 28px",
                borderLeft: f.border ? "1px solid var(--border)" : "none",
              }}
            >
              <div style={{
                width: 32, height: 32,
                background: "var(--accent-dim)",
                border: "1px solid var(--accent-border)",
                borderRadius: 7,
                display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: 14,
              }}>
                <f.icon size={15} color="var(--accent-light)" />
              </div>
              <h3 style={{
                margin: 0, marginBottom: 8,
                fontSize: 14, fontWeight: 600,
                color: "var(--text)",
                letterSpacing: "-0.01em",
              }}>
                {f.title}
              </h3>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-2)", lineHeight: 1.65 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .home-grid     { grid-template-columns: 1fr !important; gap: 36px !important; }
          .features-grid { grid-template-columns: 1fr !important; }
          .features-grid > div { border-left: none !important; border-top: 1px solid var(--border); }
        }
      `}</style>
    </div>
  );
}

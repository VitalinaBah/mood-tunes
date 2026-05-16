import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { moodAPI } from "../api/axios";
import { useToast } from "../context/ToastContext";
import { Check, ArrowRight } from "lucide-react";

const MOODS = [
  { id: "happy",    label: "Щасливий",     emoji: "😊", color: "var(--mood-happy)",     desc: "Добрий настрій, радість" },
  { id: "sad",      label: "Сумний",        emoji: "😢", color: "var(--mood-sad)",       desc: "Меланхолія, спокій" },
  { id: "energetic",label: "Енергійний",   emoji: "⚡", color: "var(--mood-energetic)", desc: "Активність, драйв" },
  { id: "relaxed",  label: "Розслаблений", emoji: "😌", color: "var(--mood-relaxed)",   desc: "Спокій, відпочинок" },
  { id: "angry",    label: "Злий",          emoji: "😠", color: "var(--mood-angry)",     desc: "Напруга, інтенсивність" },
  { id: "romantic", label: "Романтичний",  emoji: "💕", color: "var(--mood-romantic)",  desc: "Тепло, ніжність" },
];

const INTENSITY_LABELS = ["Трохи", "Помірно", "Середньо", "Сильно", "Дуже сильно"];

export { MOODS };

export default function Mood() {
  const navigate = useNavigate();
  const { show } = useToast();
  const [selected, setSelected] = useState(null);
  const [intensity, setIntensity] = useState(3);
  const [loading, setLoading] = useState(false);

  const selectedMood = MOODS.find(m => m.id === selected);

  const handleSubmit = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const res = await moodAPI.createSession(selected, intensity);
      const sessionId = res?.data?.sessionId || res?.data?._id || res?.data?.id;
      localStorage.setItem(
        "moodSession",
        JSON.stringify({ mood: selected, intensity, sessionId })
      );
      navigate("/recommendations");
    } catch (err) {
      show(err?.response?.data?.message || "Помилка створення сесії", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "transparent", paddingTop: 48 }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px 48px" }}>

        {/* Page header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{
            margin: 0, marginBottom: 6,
            fontSize: 22, fontWeight: 700,
            color: "var(--text)", letterSpacing: "-0.02em",
          }}>
            Як ти себе почуваєш?
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "var(--text-2)" }}>
            Обери настрій — підберемо треки під твій стан
          </p>
        </div>

        {/* Mood grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 1,
          background: "var(--border)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          overflow: "hidden",
        }}
          className="mood-grid"
        >
          {MOODS.map(m => {
            const active = selected === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelected(active ? null : m.id)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  padding: "16px 18px",
                  background: active ? "var(--raised)" : "var(--surface)",
                  border: "none",
                  borderLeft: `3px solid ${active ? m.color : "transparent"}`,
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "background 0.12s, border-color 0.12s",
                  position: "relative",
                }}
                onMouseEnter={e => {
                  if (!active) e.currentTarget.style.background = "var(--raised)";
                }}
                onMouseLeave={e => {
                  if (!active) e.currentTarget.style.background = "var(--surface)";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 20 }}>{m.emoji}</span>
                  {active && (
                    <div style={{
                      width: 16, height: 16,
                      background: m.color,
                      borderRadius: "50%",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <Check size={10} color="white" strokeWidth={3} />
                    </div>
                  )}
                </div>
                <div>
                  <div style={{
                    fontSize: 13, fontWeight: 600,
                    color: "var(--text)",
                    letterSpacing: "-0.01em",
                    marginBottom: 2,
                  }}>
                    {m.label}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-3)" }}>
                    {m.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Intensity panel — only when selected */}
        <div style={{
          marginTop: 12,
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          overflow: "hidden",
          transition: "opacity 0.2s",
          opacity: selected ? 1 : 0.4,
          pointerEvents: selected ? "auto" : "none",
        }}>
          <div style={{
            padding: "14px 18px 12px",
            borderBottom: "1px solid var(--border)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="label-caps">Інтенсивність</span>
              {selectedMood && (
                <span style={{
                  fontSize: 11, fontWeight: 600,
                  padding: "2px 7px",
                  borderRadius: 3,
                  background: `${selectedMood.color}18`,
                  color: selectedMood.color,
                  border: `1px solid ${selectedMood.color}30`,
                }}>
                  {selectedMood.label}
                </span>
              )}
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>
              {INTENSITY_LABELS[intensity - 1]}
            </span>
          </div>
          <div style={{ padding: "16px 18px" }}>
            <input
              type="range"
              min={1} max={5}
              value={intensity}
              onChange={e => setIntensity(Number(e.target.value))}
              style={{ accentColor: selectedMood?.color || "var(--accent)" }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              {INTENSITY_LABELS.map((l, i) => (
                <span
                  key={l}
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: i + 1 === intensity ? "var(--text-2)" : "var(--text-3)",
                    transition: "color 0.1s",
                  }}
                >
                  {i + 1}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12 }}>
          {selected && (
            <span style={{ fontSize: 13, color: "var(--text-3)" }}>
              {selectedMood?.emoji} {selectedMood?.label} · {INTENSITY_LABELS[intensity - 1]}
            </span>
          )}
          <button
            disabled={!selected || loading}
            onClick={handleSubmit}
            className="btn-primary"
            style={{ gap: 8 }}
          >
            {loading ? "Завантаження..." : <>Отримати музику <ArrowRight size={14} /></>}
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 520px) {
          .mood-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  );
}

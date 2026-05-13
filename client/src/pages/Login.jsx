import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Music2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Не вдалося увійти");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex",
      minHeight: "100vh",
      background: "transparent",
    }}>
      {/* Left panel — brand */}
      <div
        style={{
          flex: "0 0 380px",
          background: "var(--surface)",
          borderRight: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          padding: "48px 40px",
        }}
        className="auth-brand"
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "auto" }}>
          <div style={{
            width: 28, height: 28,
            background: "var(--accent)",
            borderRadius: 7,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Music2 size={14} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 15, color: "var(--text)", letterSpacing: "-0.01em" }}>
            MoodTunes
          </span>
        </div>

        <div style={{ marginBottom: "auto" }}>
          <h2 style={{
            margin: 0, marginBottom: 12,
            fontSize: 26, fontWeight: 700,
            color: "var(--text)", letterSpacing: "-0.025em", lineHeight: 1.15,
          }}>
            Музика,<br />що тебе розуміє
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: "var(--text-2)", lineHeight: 1.65 }}>
            Обери настрій — отримай плейлист. Без зайвого.
          </p>

          <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              "Персональні рекомендації через Last.fm",
              "Збереження улюблених треків",
              "Хронологія твоїх настроїв",
            ].map(f => (
              <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{
                  width: 18, height: 18, borderRadius: "50%",
                  background: "var(--accent-dim)",
                  border: "1px solid var(--accent-border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, marginTop: 1,
                }}>
                  <span style={{ fontSize: 9, color: "var(--accent-light)", fontWeight: 700 }}>✓</span>
                </div>
                <span style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.5 }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 24px",
      }}>
        <div style={{ width: "100%", maxWidth: 360 }}>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{
              margin: 0, marginBottom: 6,
              fontSize: 20, fontWeight: 700,
              color: "var(--text)", letterSpacing: "-0.02em",
            }}>
              Вхід до облікового запису
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-2)" }}>
              Немає акаунту?{" "}
              <Link to="/register" style={{ color: "var(--accent-light)", textDecoration: "none", fontWeight: 500 }}>
                Зареєструватись
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{
                display: "block", marginBottom: 6,
                fontSize: 12, fontWeight: 600,
                color: "var(--text-2)", letterSpacing: "0.02em",
              }}>
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="field-input"
                autoComplete="email"
              />
            </div>

            <div>
              <label style={{
                display: "block", marginBottom: 6,
                fontSize: 12, fontWeight: 600,
                color: "var(--text-2)", letterSpacing: "0.02em",
              }}>
                Пароль
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="field-input"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div style={{
                padding: "10px 12px",
                background: "var(--red-dim)",
                border: "1px solid rgba(220,38,38,0.2)",
                borderRadius: 6,
                fontSize: 13,
                color: "var(--red)",
              }}
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ marginTop: 4, width: "100%", justifyContent: "center" }}
            >
              {loading ? "Вхід..." : "Увійти"}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .auth-brand { display: none !important; }
        }
      `}</style>
    </div>
  );
}

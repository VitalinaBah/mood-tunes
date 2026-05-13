import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Music2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

// Defined at module level — NOT inside Register — so React never unmounts it on re-render
function Field({ name, label, type = "text", placeholder, value, onChange, error }) {
  return (
    <div>
      <label style={{
        display: "block", marginBottom: 6,
        fontSize: 12, fontWeight: 600,
        color: "var(--text-2)", letterSpacing: "0.02em",
      }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="field-input"
        style={error ? { borderColor: "var(--red)" } : {}}
      />
      {error && (
        <p style={{ margin: "5px 0 0", fontSize: 12, color: "var(--red)" }}>{error}</p>
      )}
    </div>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors]   = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Мінімум 2 символи";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Невірний email";
    if (form.password.length < 6) e.password = "Мінімум 6 символів";
    if (form.password !== form.confirm) e.confirm = "Паролі не співпадають";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate("/");
    } catch (err) {
      setApiError(err?.response?.data?.message || "Не вдалося зареєструватись");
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
      {/* Left brand panel */}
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
            Створи акаунт<br />за 30 секунд
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: "var(--text-2)", lineHeight: 1.65 }}>
            Реєстрація дає доступ до збереження улюблених треків та хронології настроїв.
          </p>
        </div>
      </div>

      {/* Right form panel */}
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
              Реєстрація
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-2)" }}>
              Вже є акаунт?{" "}
              <Link to="/login" style={{ color: "var(--accent-light)", textDecoration: "none", fontWeight: 500 }}>
                Увійти
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Field name="name"     label="Ім'я"                  placeholder="Ваше ім'я"         value={form.name}     onChange={set("name")}     error={errors.name} />
            <Field name="email"    label="Email" type="email"   placeholder="you@example.com"   value={form.email}    onChange={set("email")}    error={errors.email} />
            <Field name="password" label="Пароль" type="password" placeholder="Мінімум 6 символів" value={form.password} onChange={set("password")} error={errors.password} />
            <Field name="confirm"  label="Підтвердження пароля" type="password" placeholder="Повторіть пароль" value={form.confirm}  onChange={set("confirm")}  error={errors.confirm} />

            {apiError && (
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
                {apiError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ marginTop: 4, width: "100%", justifyContent: "center" }}
            >
              {loading ? "Реєстрація..." : "Зареєструватись"}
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

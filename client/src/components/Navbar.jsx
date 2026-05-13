import { Link, NavLink, useNavigate } from "react-router-dom";
import { Music2, LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function NavItem({ to, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      style={({ isActive }) => ({
        padding: "4px 10px",
        borderRadius: 5,
        fontSize: 13,
        fontWeight: 500,
        textDecoration: "none",
        color: isActive ? "var(--text)" : "var(--text-2)",
        background: isActive ? "var(--raised)" : "transparent",
        transition: "color 0.12s, background 0.12s",
        whiteSpace: "nowrap",
      })}
    >
      {children}
    </NavLink>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0, left: 0, right: 0,
          zIndex: 50,
          height: 48,
          background: "rgba(255, 255, 255, 0.82)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(226, 223, 242, 0.8)",
        }}
      >
        <div
          style={{
            maxWidth: 1080,
            margin: "0 auto",
            padding: "0 20px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <Link
            to="/"
            style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", flexShrink: 0 }}
          >
            <div
              style={{
                width: 24, height: 24,
                background: "var(--accent)",
                borderRadius: 6,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <Music2 size={13} color="white" />
            </div>
            <span style={{ fontWeight: 600, fontSize: 14, color: "var(--text)", letterSpacing: "-0.01em" }}>
              MoodTunes
            </span>
          </Link>

          {/* Desktop nav */}
          <div
            style={{ display: "flex", alignItems: "center", gap: 2 }}
            className="nav-desktop"
          >
            {user ? (
              <>
                <NavItem to="/" end>Головна</NavItem>
                <NavItem to="/mood">Настрій</NavItem>
                <NavItem to="/profile">Профіль</NavItem>
                {isAdmin && (
                  <>
                    <div style={{ width: 1, height: 16, background: "var(--border)", margin: "0 8px" }} />
                    <Link
                      to="/admin"
                      style={{
                        display: "flex", alignItems: "center", gap: 5,
                        padding: "4px 10px",
                        borderRadius: 5,
                        fontSize: 12, fontWeight: 500,
                        textDecoration: "none",
                        color: "#60a5fa",
                        background: "rgba(96,165,250,0.08)",
                        border: "1px solid rgba(96,165,250,0.15)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <LayoutDashboard size={12} />
                      Admin
                    </Link>
                  </>
                )}
                <button
                  onClick={handleLogout}
                  title="Вийти"
                  aria-label="Вийти з акаунту"
                  style={{
                    display: "flex", alignItems: "center",
                    padding: "4px 8px",
                    marginLeft: 4,
                    borderRadius: 5,
                    border: "none",
                    background: "transparent",
                    color: "var(--text-3)",
                    cursor: "pointer",
                    transition: "color 0.12s",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = "var(--red)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "var(--text-3)")}
                >
                  <LogOut size={14} />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  style={{ padding: "4px 10px", borderRadius: 5, fontSize: 13, fontWeight: 500, textDecoration: "none", color: "var(--text-2)" }}
                >
                  Увійти
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                  style={{ padding: "5px 14px", fontSize: 13, marginLeft: 4 }}
                >
                  Реєстрація
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(v => !v)}
            className="nav-mobile-btn"
            style={{
              display: "none",
              padding: 6,
              background: "transparent",
              border: "none",
              color: "var(--text-2)",
              cursor: "pointer",
              borderRadius: 5,
            }}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div
          style={{
            position: "fixed",
            top: 48, left: 0, right: 0,
            zIndex: 49,
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            borderBottom: "1px solid rgba(226, 223, 242, 0.8)",
            padding: "8px 16px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {user ? (
            <>
              {[
                { to: "/", label: "Головна", end: true },
                { to: "/mood", label: "Настрій" },
                { to: "/profile", label: "Профіль" },
                ...(isAdmin ? [{ to: "/admin", label: "Admin" }] : []),
              ].map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setOpen(false)}
                  style={({ isActive }) => ({
                    padding: "9px 10px",
                    borderRadius: 5,
                    fontSize: 14, fontWeight: 500,
                    textDecoration: "none",
                    color: isActive ? "var(--text)" : "var(--text-2)",
                    background: isActive ? "var(--raised)" : "transparent",
                  })}
                >
                  {label}
                </NavLink>
              ))}
              <button
                onClick={handleLogout}
                style={{
                  marginTop: 8,
                  padding: "9px 10px",
                  borderRadius: 5,
                  border: "1px solid var(--red-dim)",
                  background: "transparent",
                  color: "var(--red)",
                  fontSize: 14, fontWeight: 500,
                  cursor: "pointer",
                  textAlign: "left",
                  display: "flex", alignItems: "center", gap: 8,
                }}
              >
                <LogOut size={14} /> Вийти
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                style={{ padding: "9px 10px", fontSize: 14, color: "var(--text-2)", textDecoration: "none" }}
              >
                Увійти
              </Link>
              <Link
                to="/register"
                onClick={() => setOpen(false)}
                className="btn-primary"
                style={{ marginTop: 4 }}
              >
                Реєстрація
              </Link>
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .nav-desktop    { display: none !important; }
          .nav-mobile-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}

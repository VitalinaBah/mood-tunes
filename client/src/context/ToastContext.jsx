import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, XCircle, Info } from "lucide-react";

export const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    bg:     "#f0fdf4",
    border: "#bbf7d0",
    icon:   "#16a34a",
    text:   "#14532d",
  },
  error: {
    bg:     "#fef2f2",
    border: "#fecaca",
    icon:   "#dc2626",
    text:   "#7f1d1d",
  },
  info: {
    bg:     "#eff6ff",
    border: "#bfdbfe",
    icon:   "#2563eb",
    text:   "#1e3a8a",
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts(t => t.filter(x => x.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        pointerEvents: "none",
      }}>
        {toasts.map(t => {
          const s = TOAST_STYLES[t.type] || TOAST_STYLES.success;
          const Icon = t.type === "error" ? XCircle : t.type === "info" ? Info : CheckCircle2;
          return (
            <div
              key={t.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 14px",
                background: s.bg,
                border: `1px solid ${s.border}`,
                borderRadius: 8,
                boxShadow: "0 4px 12px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06)",
                pointerEvents: "auto",
                minWidth: 240,
                maxWidth: 340,
              }}
            >
              <Icon size={16} color={s.icon} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 13, fontWeight: 500, color: s.text, lineHeight: 1.4 }}>
                {t.message}
              </span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

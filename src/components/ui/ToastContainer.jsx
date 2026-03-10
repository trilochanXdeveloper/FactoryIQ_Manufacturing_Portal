// =============================================================
// src/components/ui/ToastContainer.jsx
// Slide-in toast notifications — top-right, auto-dismiss, stackable
// =============================================================

import { useApp } from "../../context/AppContext";

const TOAST_STYLES = {
  success: { border: "#00E5A0", icon: "✓", color: "#00E5A0", bg: "rgba(0,229,160,0.1)" },
  error:   { border: "#FF4D6A", icon: "✕", color: "#FF4D6A", bg: "rgba(255,77,106,0.1)" },
  warning: { border: "#FFB800", icon: "⚠", color: "#FFB800", bg: "rgba(255,184,0,0.1)"  },
  info:    { border: "#00D4FF", icon: "ℹ", color: "#00D4FF", bg: "rgba(0,212,255,0.1)"  },
};

const Toast = ({ toast, onRemove }) => {
  const s = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: 12,
      padding: "12px 16px",
      background: "#0F1628",
      border: `1px solid ${s.border}55`,
      borderLeft: `3px solid ${s.border}`,
      borderRadius: 8,
      boxShadow: `0 4px 20px rgba(0,0,0,0.4), 0 0 12px ${s.border}22`,
      minWidth: 280, maxWidth: 360,
      animation: "toastIn 0.25s ease",
      position: "relative",
    }}>
      {/* Icon */}
      <div style={{
        width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
        background: s.bg, border: `1px solid ${s.border}44`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, color: s.color, fontWeight: 700, marginTop: 1,
      }}>
        {s.icon}
      </div>
      {/* Message */}
      <div style={{ flex: 1, fontSize: 13, color: "#C0D0F0", lineHeight: 1.5 }}>
        {toast.message}
      </div>
      {/* Dismiss */}
      <button
        onClick={() => onRemove(toast.id)}
        style={{
          background: "none", border: "none", color: "#4A5E8A",
          cursor: "pointer", fontSize: 14, padding: "0 0 0 4px",
          lineHeight: 1, flexShrink: 0,
        }}>
        ×
      </button>
    </div>
  );
};

const ToastContainer = () => {
  const { toasts, removeToast } = useApp();
  if (!toasts.length) return null;

  return (
    <>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(32px); }
          to   { opacity: 1; transform: translateX(0);    }
        }
      `}</style>
      <div style={{
        position: "fixed", top: 72, right: 20, zIndex: 9999,
        display: "flex", flexDirection: "column", gap: 8,
        pointerEvents: "none",
      }}>
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: "all" }}>
            <Toast toast={t} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </>
  );
};

export default ToastContainer;

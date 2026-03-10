// =============================================================
// src/components/ui/ProgressBar.jsx
// =============================================================

export const ProgressBar = ({ value, color = "#00D4FF" }) => (
  <div className="progress-bar" style={{ width: "100%" }}>
    <div className="progress-fill" style={{ width: `${value}%`, background: color }} />
  </div>
);

// =============================================================
// src/components/ui/KPICard.jsx
// =============================================================
import Icon from "./Icon";

export const KPICard = ({ label, value, sub, color = "#00D4FF", icon }) => (
  <div className="stat-card animate-in">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 8 }}>
          {label}
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, color, fontFamily: "'Rajdhani', sans-serif", lineHeight: 1 }}>
          {value}
        </div>
        {sub && <div style={{ fontSize: 11, color: "#7A90C0", marginTop: 6 }}>{sub}</div>}
      </div>
      {icon && (
        <div style={{ color, opacity: 0.6 }}>
          <Icon name={icon} size={28} />
        </div>
      )}
    </div>
  </div>
);

// =============================================================
// src/components/ui/MiniChart.jsx
// =============================================================

export const MiniChart = ({ data, color = "#00D4FF", height = 60 }) => {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height, padding: "8px 0" }}>
      {data.map((v, i) => (
        <div
          key={i}
          className="chart-bar"
          style={{
            flex: 1,
            height: `${(v / max) * 100}%`,
            background: `linear-gradient(180deg, ${color}, ${color}66)`,
            minHeight: 3,
          }}
        />
      ))}
    </div>
  );
};

// =============================================================
// src/components/ui/SectionHeader.jsx
// =============================================================

export const SectionHeader = ({ title, subtitle, action }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Rajdhani', sans-serif", color: "#E8F0FF", letterSpacing: "0.5px" }}>
        {title}
      </h2>
      {subtitle && <p style={{ fontSize: 12, color: "#4A5E8A", marginTop: 3 }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);

// =============================================================
// src/components/ui/SearchBar.jsx
// =============================================================

export const SearchBar = ({ placeholder, value, onChange }) => (
  <div style={{ position: "relative" }}>
    <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#4A5E8A" }}>
      <Icon name="search" size={14} />
    </div>
    <input
      placeholder={placeholder || "Search..."}
      value={value}
      onChange={onChange}
      style={{ paddingLeft: 36 }}
    />
  </div>
);

// =============================================================
// src/components/ui/Modal.jsx
// =============================================================

export const Modal = ({ title, onClose, children }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <h3 style={{ fontFamily: "Rajdhani", fontSize: 18, fontWeight: 700, color: "#E8F0FF" }}>{title}</h3>
        <button className="btn-secondary" style={{ padding: "4px 12px" }} onClick={onClose}>✕</button>
      </div>
      {children}
    </div>
  </div>
);

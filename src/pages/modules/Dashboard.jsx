// =============================================================
// src/pages/modules/Dashboard.jsx
// Main dashboard — KPIs, program health, alerts, charts, shipments
// UPDATED: Alerts now pull from AppContext (dismissable, View links),
//          toast fires on alert dismiss
// =============================================================

import { KPICard, MiniChart, SectionHeader, ProgressBar } from "../../components/ui/UIComponents";
import StatusTag from "../../components/ui/StatusTag";
import { MOCK_PROGRAMS, MOCK_SHIPMENTS } from "../../data/mockData";
import { useApp } from "../../context/AppContext";

const ALERT_COLOR = { warning: "#FFB800", alert: "#FF4D6A", info: "#00D4FF", success: "#00E5A0" };

const Dashboard = ({ user }) => {
  const { notifications, dismissNotif, toast, addNotification } = useApp();

  const handleDismiss = (notif) => {
    dismissNotif(notif.id);
    toast.info("Alert dismissed");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* Welcome row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, fontFamily: "Rajdhani", color: "#E8F0FF" }}>
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p style={{ fontSize: 13, color: "#4A5E8A", marginTop: 4 }}>
            {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <span className={`tag tag-${user.role === "internal" ? "blue" : "purple"}`}>
            {user.role === "internal" ? "Internal" : "Customer"}
          </span>
          <span className="tag tag-purple">{user.department}</span>
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        <KPICard label="Active Programs"  value="12"    sub="↑2 from last month" color="#00D4FF" icon="program" />
        <KPICard label="Yield Rate"       value="98.4%" sub="↑0.3% this week"   color="#00E5A0" icon="quality" />
        <KPICard label="Open NCRs"        value="7"     sub="3 critical"         color="#FFB800" icon="warning" />
        <KPICard label="On-Time Delivery" value="94.2%" sub="Target: 95%"        color="#8B5CF6" icon="truck"   />
      </div>

      {/* Program health + alerts */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>

        {/* Program health */}
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader title="Program Health Overview" subtitle="Active programs status" />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {MOCK_PROGRAMS.map(p => {
              const dotColor = p.status === "Green" ? "#00E5A0" : p.status === "Yellow" ? "#FFB800" : "#FF4D6A";
              return (
                <div key={p.id} style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "10px 14px", background: "#0A0E1A", borderRadius: 8,
                  border: "1px solid #1A2444", transition: "border-color 0.15s",
                }}>
                  <div style={{
                    width: 10, height: 10, borderRadius: "50%", flexShrink: 0,
                    background: dotColor, boxShadow: `0 0 8px ${dotColor}`,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: 11, color: "#4A5E8A" }}>{p.customer} · {p.site}</div>
                  </div>
                  <div style={{ width: 100 }}>
                    <div style={{ fontSize: 11, color: "#7A90C0", textAlign: "right", marginBottom: 4 }}>{p.progress}%</div>
                    <ProgressBar value={p.progress} color={dotColor} />
                  </div>
                  <StatusTag status={p.phase} />
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Alerts panel — live from context, dismissable ── */}
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title={`Alerts${notifications.length > 0 ? ` (${notifications.length})` : ""}`}
            subtitle={notifications.length === 0 ? "All clear" : undefined}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {notifications.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "28px 0",
                color: "#4A5E8A", fontSize: 13,
              }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>✓</div>
                No active alerts
              </div>
            ) : (
              notifications.map(n => (
                <div key={n.id} style={{
                  background: "#0A0E1A", borderRadius: 8,
                  border: `1px solid ${n.read ? "#1A2444" : ALERT_COLOR[n.type] + "33"}`,
                  padding: "10px 12px",
                  transition: "border-color 0.2s",
                }}>
                  <div style={{ display: "flex", gap: 10 }}>
                    {/* Colour dot */}
                    <div style={{
                      width: 7, height: 7, borderRadius: "50%", marginTop: 5, flexShrink: 0,
                      background: ALERT_COLOR[n.type],
                      boxShadow: n.read ? "none" : `0 0 6px ${ALERT_COLOR[n.type]}`,
                    }} />
                    {/* Text */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, color: n.read ? "#7A90C0" : "#C0D0F0", lineHeight: 1.5 }}>
                        {n.text}
                      </div>
                      <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 3 }}>{n.time}</div>
                    </div>
                    {/* Dismiss × */}
                    <button
                      onClick={() => handleDismiss(n)}
                      title="Dismiss alert"
                      style={{
                        background: "none", border: "none", color: "#4A5E8A",
                        cursor: "pointer", fontSize: 14, padding: "0 2px",
                        alignSelf: "flex-start", lineHeight: 1,
                        transition: "color 0.1s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.color = "#FF4D6A"}
                      onMouseLeave={e => e.currentTarget.style.color = "#4A5E8A"}>
                      ×
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Mini charts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {[
          { label: "Weekly Output", data: [320,450,380,520,490,560,480], color: "#00D4FF" },
          { label: "Defect Rate %", data: [1.2,0.9,1.4,0.8,0.7,1.1,0.6], color: "#FFB800" },
          { label: "OTD Rate %",    data: [91,94,92,96,93,95,94],         color: "#00E5A0" },
        ].map(c => (
          <div key={c.label} className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 12, color: "#7A90C0", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: c.color, fontFamily: "Rajdhani" }}>
              {c.data[c.data.length - 1]}{c.label.includes("%") ? "%" : ""}
            </div>
            <MiniChart data={c.data} color={c.color} />
            <div style={{ fontSize: 10, color: "#4A5E8A" }}>Last 7 days</div>
          </div>
        ))}
      </div>

      {/* Recent shipments */}
      <div className="card" style={{ padding: 20 }}>
        <SectionHeader title="Recent Shipments" />
        <table>
          <thead>
            <tr><th>Shipment ID</th><th>Program</th><th>Customer</th><th>Qty</th><th>Status</th><th>ETA</th></tr>
          </thead>
          <tbody>
            {MOCK_SHIPMENTS.map(s => (
              <tr key={s.id}>
                <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 12 }}>{s.id}</td>
                <td>{s.program}</td>
                <td style={{ color: "#7A90C0" }}>{s.customer}</td>
                <td>{s.qty}</td>
                <td><StatusTag status={s.status} /></td>
                <td style={{ color: "#7A90C0" }}>{s.eta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;

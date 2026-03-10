// =============================================================
// src/components/layout/Sidebar.jsx
// Collapsible left navigation sidebar
// =============================================================

import Icon from "../ui/Icon";

const NAV_ITEMS_INTERNAL = [
  { id: "dashboard",  label: "Dashboard",    icon: "dashboard"   },
  { id: "programs",   label: "Programs",     icon: "program"     },
  { id: "production", label: "Production",   icon: "production"  },
  { id: "quality",    label: "Quality",      icon: "quality"     },
  { id: "supply",     label: "Supply Chain", icon: "supply"      },
  { id: "aftersales", label: "After-Sales",  icon: "afterSales"  },
  { id: "docs",       label: "Documents",    icon: "docs"        },
  { id: "analytics",  label: "Analytics",    icon: "analytics"   },
];

const NAV_ITEMS_CUSTOMER = NAV_ITEMS_INTERNAL.filter(n =>
  ["dashboard", "programs", "supply", "aftersales", "docs"].includes(n.id)
);

const Sidebar = ({ user, page, onNavigate, collapsed, onLogout }) => {
  const navItems = user.role === "customer" ? NAV_ITEMS_CUSTOMER : NAV_ITEMS_INTERNAL;

  return (
    <div style={{
      width: collapsed ? 60 : 220,
      background: "#0F1628",
      borderRight: "1px solid #1E2D50",
      display: "flex",
      flexDirection: "column",
      transition: "width 0.2s",
      flexShrink: 0,
      position: "sticky",
      top: 0,
      height: "100vh",
      overflow: "hidden",
    }}>
      {/* ── Logo ── */}
      <div style={{ padding: "18px 14px", borderBottom: "1px solid #1E2D50", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 32, height: 32,
          background: "linear-gradient(135deg, #00D4FF, #0066AA)",
          borderRadius: 7,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
          boxShadow: "0 0 12px rgba(0,212,255,0.3)",
        }}>
          <span style={{ fontSize: 14, fontWeight: 900, color: "#0A0E1A", fontFamily: "Rajdhani" }}>N</span>
        </div>
        {!collapsed && (
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "Rajdhani", color: "#E8F0FF", letterSpacing: "1px" }}>NEXGILE</div>
            <div style={{ fontSize: 9, color: "#4A5E8A", letterSpacing: "2px" }}>FACTORYIQ</div>
          </div>
        )}
      </div>

      {/* ── Nav items ── */}
      <div style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
        {navItems.map(item => (
          <div
            key={item.id}
            className={`sidebar-item ${page === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
            style={{ justifyContent: collapsed ? "center" : "flex-start", marginBottom: 2 }}
            title={collapsed ? item.label : ""}
          >
            <Icon name={item.icon} size={16} />
            {!collapsed && <span>{item.label}</span>}
          </div>
        ))}
      </div>

      {/* ── User block ── */}
      <div style={{ padding: "12px 8px", borderTop: "1px solid #1E2D50" }}>
        {!collapsed && (
          <div style={{
            padding: "10px 14px",
            background: "#0A0E1A",
            borderRadius: 8,
            marginBottom: 8,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg, #00D4FF, #8B5CF6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#0A0E1A" }}>{user.avatar}</span>
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user.name}
              </div>
              <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "capitalize" }}>{user.role}</div>
            </div>
          </div>
        )}
        <div
          className="sidebar-item"
          onClick={onLogout}
          style={{ justifyContent: collapsed ? "center" : "flex-start", color: "#FF4D6A" }}
          title={collapsed ? "Logout" : ""}
        >
          <Icon name="logout" size={15} />
          {!collapsed && <span>Sign Out</span>}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

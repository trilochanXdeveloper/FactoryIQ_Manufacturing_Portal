// =============================================================
// src/components/layout/TopBar.jsx
// Sticky top bar — breadcrumb, Cmd+K search, notification centre,
// user profile dropdown with sign-out
// =============================================================

import { useState, useRef, useEffect } from "react";
import Icon from "../ui/Icon";
import { useApp } from "../../context/AppContext";

const NOTIF_COLORS = {
  warning: "#FFB800",
  alert:   "#FF4D6A",
  info:    "#00D4FF",
  success: "#00E5A0",
};

const TopBar = ({ user, page, onToggleSidebar, onOpenSearch, onNavigate, onLogout }) => {
  const { notifications, unreadCount, markAllRead, dismissNotif } = useApp();

  const [showNotifs,  setShowNotifs]  = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const notifsRef  = useRef(null);
  const profileRef = useRef(null);

  const pageLabel = page === "aftersales"
    ? "After-Sales"
    : page.charAt(0).toUpperCase() + page.slice(1);

  // Close panels on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifsRef.current  && !notifsRef.current.contains(e.target))  setShowNotifs(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div style={{
      height: 56,
      background: "#0F1628",
      borderBottom: "1px solid #1E2D50",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 20px",
      position: "sticky", top: 0, zIndex: 200,
    }}>

      {/* ── Left: hamburger + breadcrumb ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button
          onClick={onToggleSidebar}
          style={{ background: "none", border: "none", color: "#7A90C0", cursor: "pointer", padding: 4 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {[0,1,2].map(i => <div key={i} style={{ width: 18, height: 2, background: "#7A90C0", borderRadius: 1 }} />)}
          </div>
        </button>
        <div style={{ fontSize: 12, color: "#4A5E8A" }}>
          <span style={{ color: "#7A90C0" }}>Portal</span>
          <span style={{ margin: "0 6px" }}>›</span>
          <span style={{ color: "#E8F0FF" }}>{pageLabel}</span>
        </div>
      </div>

      {/* ── Right cluster ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>

        {/* Cmd+K search trigger */}
        <button
          onClick={onOpenSearch}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "rgba(255,255,255,0.04)", border: "1px solid #1E2D50",
            borderRadius: 8, padding: "5px 12px", cursor: "pointer",
            color: "#4A5E8A", fontSize: 12, marginRight: 8,
            transition: "all 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#00D4FF55"; e.currentTarget.style.color = "#7A90C0"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#1E2D50";   e.currentTarget.style.color = "#4A5E8A"; }}>
          <span style={{ fontSize: 14 }}>⌕</span>
          <span>Search…</span>
          <kbd style={{
            fontSize: 9, border: "1px solid #243560", borderRadius: 3,
            padding: "1px 5px", fontFamily: "Share Tech Mono", color: "#4A5E8A",
          }}>
            ⌘K
          </kbd>
        </button>

        {/* ── Notification bell ── */}
        <div ref={notifsRef} style={{ position: "relative" }}>
          <button
            onClick={() => { setShowNotifs(v => !v); setShowProfile(false); }}
            style={{
              background: showNotifs ? "rgba(0,212,255,0.1)" : "none",
              border: showNotifs ? "1px solid rgba(0,212,255,0.2)" : "1px solid transparent",
              borderRadius: 8, padding: "6px 8px", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s",
            }}>
            <Icon name="bell" size={18} color={showNotifs ? "#00D4FF" : "#7A90C0"} />
            {unreadCount > 0 && (
              <div style={{
                position: "absolute", top: 4, right: 4,
                width: 14, height: 14, borderRadius: "50%",
                background: "#FF4D6A", fontSize: 9, color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, pointerEvents: "none",
              }}>
                {unreadCount}
              </div>
            )}
          </button>

          {/* Notification dropdown */}
          {showNotifs && (
            <div style={{
              position: "absolute", top: "calc(100% + 8px)", right: 0,
              width: 340, background: "#0F1628",
              border: "1px solid #1E2D50", borderRadius: 10,
              boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
              zIndex: 300, overflow: "hidden",
            }}>
              {/* Header */}
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "12px 16px", borderBottom: "1px solid #1E2D50",
              }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani" }}>
                  Notifications {unreadCount > 0 && <span style={{ color: "#FF4D6A" }}>({unreadCount})</span>}
                </span>
                {unreadCount > 0 && (
                  <button onClick={markAllRead}
                    style={{ background: "none", border: "none", fontSize: 11, color: "#00D4FF", cursor: "pointer" }}>
                    Mark all read
                  </button>
                )}
              </div>

              {/* Items */}
              <div style={{ maxHeight: 300, overflowY: "auto" }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: "24px", textAlign: "center", color: "#4A5E8A", fontSize: 13 }}>
                    All caught up ✓
                  </div>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} style={{
                      display: "flex", gap: 12, padding: "12px 16px",
                      background: n.read ? "transparent" : "rgba(0,212,255,0.03)",
                      borderBottom: "1px solid #1A2444",
                      transition: "background 0.1s",
                    }}>
                      <div style={{
                        width: 8, height: 8, borderRadius: "50%", marginTop: 5, flexShrink: 0,
                        background: NOTIF_COLORS[n.type] || "#7A90C0",
                        boxShadow: n.read ? "none" : `0 0 6px ${NOTIF_COLORS[n.type]}`,
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, color: n.read ? "#7A90C0" : "#C0D0F0", lineHeight: 1.5 }}>
                          {n.text}
                        </div>
                        <div style={{ display: "flex", gap: 10, marginTop: 4, alignItems: "center" }}>
                          <span style={{ fontSize: 10, color: "#4A5E8A" }}>{n.time}</span>
                          <button
                            onClick={() => { onNavigate(n.module); setShowNotifs(false); }}
                            style={{ background: "none", border: "none", fontSize: 10, color: "#00D4FF", cursor: "pointer", padding: 0 }}>
                            View →
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => dismissNotif(n.id)}
                        style={{ background: "none", border: "none", color: "#4A5E8A", cursor: "pointer", fontSize: 13, alignSelf: "flex-start" }}>
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div style={{ padding: "10px 16px", borderTop: "1px solid #1E2D50", textAlign: "center" }}>
                <button style={{ background: "none", border: "none", fontSize: 11, color: "#4A5E8A", cursor: "pointer" }}>
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        <div style={{ height: 20, width: 1, background: "#1E2D50", margin: "0 4px" }} />

        {/* ── User profile dropdown ── */}
        <div ref={profileRef} style={{ position: "relative" }}>
          <button
            onClick={() => { setShowProfile(v => !v); setShowNotifs(false); }}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              background: showProfile ? "rgba(0,212,255,0.08)" : "none",
              border: showProfile ? "1px solid rgba(0,212,255,0.2)" : "1px solid transparent",
              borderRadius: 8, padding: "4px 10px 4px 4px",
              cursor: "pointer", transition: "all 0.15s",
            }}>
            {/* Avatar */}
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "linear-gradient(135deg, #00D4FF, #8B5CF6)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#0A0E1A" }}>{user.avatar}</span>
            </div>
            <div style={{ fontSize: 12, textAlign: "left" }}>
              <div style={{ color: "#E8F0FF", fontWeight: 600 }}>{user.name}</div>
              <div style={{ color: "#4A5E8A", fontSize: 10 }}>{user.department}</div>
            </div>
            <span style={{ color: "#4A5E8A", fontSize: 10, marginLeft: 2 }}>▾</span>
          </button>

          {/* Profile dropdown */}
          {showProfile && (
            <div style={{
              position: "absolute", top: "calc(100% + 8px)", right: 0,
              width: 220, background: "#0F1628",
              border: "1px solid #1E2D50", borderRadius: 10,
              boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
              zIndex: 300, overflow: "hidden",
            }}>
              {/* Profile header */}
              <div style={{
                padding: "14px 16px", borderBottom: "1px solid #1E2D50",
                background: "rgba(0,212,255,0.04)",
              }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: "linear-gradient(135deg, #00D4FF, #8B5CF6)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#0A0E1A" }}>{user.avatar}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#E8F0FF" }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: "#7A90C0" }}>{user.email}</div>
                  </div>
                </div>
                <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
                  <span className={`tag tag-${user.role === "internal" ? "blue" : "purple"}`} style={{ fontSize: 10 }}>
                    {user.role === "internal" ? "Internal" : "Customer"}
                  </span>
                  <span className="tag tag-purple" style={{ fontSize: 10 }}>{user.department}</span>
                </div>
              </div>

              {/* Menu items */}
              {[
                { icon: "👤", label: "My Profile",      action: null },
                { icon: "⚙️", label: "Preferences",     action: null },
                { icon: "🔔", label: "Notification Settings", action: null },
                { icon: "❓", label: "Help & Support",  action: null },
              ].map(item => (
                <button key={item.label}
                  onClick={() => item.action?.()}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 16px", background: "none", border: "none",
                    color: "#C0D0F0", fontSize: 13, cursor: "pointer", textAlign: "left",
                    borderBottom: "1px solid #1A2444", transition: "background 0.1s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}>
                  <span style={{ fontSize: 14 }}>{item.icon}</span>
                  {item.label}
                </button>
              ))}

              {/* Sign out */}
              <button
                onClick={() => { setShowProfile(false); onLogout(); }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 10,
                  padding: "11px 16px", background: "none", border: "none",
                  color: "#FF4D6A", fontSize: 13, cursor: "pointer", textAlign: "left",
                  transition: "background 0.1s",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,77,106,0.08)"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}>
                <span>🚪</span>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopBar;

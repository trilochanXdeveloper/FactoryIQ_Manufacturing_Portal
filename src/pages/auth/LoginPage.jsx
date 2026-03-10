// =============================================================
// src/pages/auth/LoginPage.jsx
// Split-screen login — dramatic left branding panel + right form
// Left: animated grid, feature highlights, live stat counters
// Right: clean sign-in form with demo account quick-fill
// =============================================================

import { useState, useEffect } from "react";
import { MOCK_USERS } from "../../data/mockData";

// ── Animated counter ─────────────────────────────────────────
const Counter = ({ target, suffix = "", duration = 1800 }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [target, duration]);
  return <>{val.toLocaleString()}{suffix}</>;
};

// ── Feature row ──────────────────────────────────────────────
const Feature = ({ icon, title, desc, delay }) => (
  <div style={{
    display: "flex", gap: 14, alignItems: "flex-start",
    animation: `fadeInLeft 0.5s ease ${delay}s both`,
  }}>
    <div style={{
      width: 36, height: 36, borderRadius: 8, flexShrink: 0,
      background: "rgba(0,212,255,0.1)",
      border: "1px solid rgba(0,212,255,0.2)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 16,
    }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF", fontFamily: "Rajdhani", letterSpacing: "0.3px" }}>
        {title}
      </div>
      <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 2, lineHeight: 1.5 }}>{desc}</div>
    </div>
  </div>
);

// ── Stat pill ────────────────────────────────────────────────
const Stat = ({ value, label, target, suffix, delay }) => (
  <div style={{
    background: "rgba(0,212,255,0.05)",
    border: "1px solid rgba(0,212,255,0.12)",
    borderRadius: 10, padding: "14px 18px",
    animation: `fadeInUp 0.5s ease ${delay}s both`,
  }}>
    <div style={{
      fontSize: 26, fontWeight: 700, color: "#00D4FF",
      fontFamily: "Rajdhani", letterSpacing: "-0.5px", lineHeight: 1,
    }}>
      <Counter target={target} suffix={suffix} />
    </div>
    <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>
      {label}
    </div>
  </div>
);

// ════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════════════════════
const LoginPage = ({ onLogin, onRegister }) => {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleLogin = () => {
    if (!email || !password) { setError("Please enter your email and password."); return; }
    setLoading(true);
    setError("");
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.email === email && u.password === password);
      if (user) onLogin(user);
      else { setError("Invalid credentials. Try a demo account below."); setLoading(false); }
    }, 900);
  };

  return (
    <>
      <style>{`
        @keyframes fadeInLeft {
          from { opacity: 0; transform: translateX(-20px); }
          to   { opacity: 1; transform: translateX(0);     }
        }
        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0);    }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        @keyframes pulseOrb {
          0%, 100% { opacity: 0.6; transform: scale(1);    }
          50%       { opacity: 1;   transform: scale(1.08); }
        }
        @keyframes gridScroll {
          from { background-position: 0 0;     }
          to   { background-position: 40px 40px; }
        }
        @keyframes scanDown {
          from { top: 0%;   opacity: 0.6; }
          to   { top: 100%; opacity: 0;   }
        }
        .login-input {
          width: 100%;
          background: rgba(255,255,255,0.03);
          border: 1px solid #1E2D50;
          border-radius: 8px;
          padding: 12px 14px;
          color: #E8F0FF;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
          font-family: 'Exo 2', sans-serif;
        }
        .login-input:focus {
          border-color: rgba(0,212,255,0.5);
          box-shadow: 0 0 0 3px rgba(0,212,255,0.08);
        }
        .login-input::placeholder { color: #2A3A5A; }
        .use-btn:hover {
          background: rgba(0,212,255,0.15) !important;
          border-color: rgba(0,212,255,0.3) !important;
          color: #00D4FF !important;
        }
      `}</style>

      <div style={{
        minHeight: "100vh", display: "flex",
        background: "#0A0E1A", fontFamily: "'Exo 2', sans-serif",
      }}>

        {/* ══════════════════════════════════════
            LEFT PANEL — Branding + Features
        ══════════════════════════════════════ */}
        <div style={{
          flex: "0 0 52%", position: "relative",
          background: "#080C18",
          borderRight: "1px solid #1E2D50",
          overflow: "hidden",
          display: "flex", flexDirection: "column",
          padding: "52px 56px",
        }}>

          {/* Animated grid background */}
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            backgroundImage: `
              linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
            animation: "gridScroll 8s linear infinite",
          }} />

          {/* Scan line effect */}
          <div style={{
            position: "absolute", left: 0, right: 0, height: 120,
            background: "linear-gradient(180deg, transparent, rgba(0,212,255,0.03), transparent)",
            animation: "scanDown 6s ease-in-out infinite",
            pointerEvents: "none",
          }} />

          {/* Glow orbs */}
          <div style={{
            position: "absolute", width: 600, height: 600, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,212,255,0.07) 0%, transparent 65%)",
            top: -200, left: -200, pointerEvents: "none",
            animation: "pulseOrb 6s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute", width: 400, height: 400, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 65%)",
            bottom: -100, right: -80, pointerEvents: "none",
            animation: "pulseOrb 8s ease-in-out infinite 2s",
          }} />

          {/* Content — sits above bg */}
          <div style={{ position: "relative", zIndex: 1, flex: 1, display: "flex", flexDirection: "column" }}>

            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 64, animation: "fadeInLeft 0.5s ease 0.1s both" }}>
              <div style={{
                width: 46, height: 46,
                background: "linear-gradient(135deg, #00D4FF, #0055AA)",
                borderRadius: 11,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 32px rgba(0,212,255,0.4), 0 4px 12px rgba(0,0,0,0.4)",
              }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: "#0A0E1A", fontFamily: "Rajdhani" }}>N</span>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "Rajdhani", color: "#E8F0FF", letterSpacing: "2px" }}>NEXGILE</div>
                <div style={{ fontSize: 9, color: "#00D4FF", letterSpacing: "4px", textTransform: "uppercase", marginTop: 1 }}>FactoryIQ Platform</div>
              </div>
            </div>

            {/* Headline */}
            <div style={{
              marginBottom: 40,
              animation: "fadeInLeft 0.5s ease 0.2s both",
            }}>
              <h1 style={{
                fontSize: 38, fontWeight: 700, fontFamily: "Rajdhani",
                color: "#E8F0FF", lineHeight: 1.15, marginBottom: 14,
                letterSpacing: "-0.5px",
              }}>
                Manufacturing<br />
                <span style={{
                  background: "linear-gradient(90deg, #00D4FF, #8B5CF6)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                }}>
                  Excellence Portal
                </span>
              </h1>
              <p style={{ fontSize: 14, color: "#4A5E8A", lineHeight: 1.7, maxWidth: 380 }}>
                End-to-end visibility across programs, quality, supply chain, and after-sales — built for precision manufacturers.
              </p>
            </div>

            {/* Features */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 48 }}>
              <Feature icon="📋" title="Program Management"     desc="Stage gates, PPAP tracking, BOM and milestone oversight"         delay={0.3} />
              <Feature icon="⚙️" title="Production Intelligence" desc="Live WO monitoring, yield tracking, line capacity planning"       delay={0.4} />
              <Feature icon="✅" title="Quality & Compliance"    desc="NCR/CAPA, SPC analytics, certifications and audit scheduling"    delay={0.5} />
              <Feature icon="🌐" title="Supply Chain Visibility" desc="Supplier scorecards, PO tracking, inventory and demand forecast"  delay={0.6} />
            </div>

            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: "auto" }}>
              <Stat target={98}  suffix="%" label="Avg Yield Rate"    delay={0.7} />
              <Stat target={94}  suffix="%" label="On-Time Delivery"  delay={0.8} />
              <Stat target={12}  suffix=""  label="Active Programs"   delay={0.9} />
            </div>

          </div>

          {/* Bottom tag line */}
          <div style={{
            position: "relative", zIndex: 1,
            marginTop: 28,
            fontSize: 11, color: "#1E2D50",
            letterSpacing: "0.5px",
          }}>
            ISO 9001 · IATF 16949 · IPC-A-610 Compliant Manufacturing
          </div>
        </div>

        {/* ══════════════════════════════════════
            RIGHT PANEL — Sign In Form
        ══════════════════════════════════════ */}
        <div style={{
          flex: 1,
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "48px 40px",
          position: "relative",
          overflow: "hidden",
        }}>

          {/* Subtle bg orb */}
          <div style={{
            position: "absolute", width: 400, height: 400, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 65%)",
            top: "10%", right: "-10%", pointerEvents: "none",
          }} />

          <div style={{
            width: "100%", maxWidth: 420, position: "relative", zIndex: 1,
            animation: "fadeInRight 0.5s ease 0.2s both",
          }}>

            {/* Form header */}
            <div style={{ marginBottom: 36 }}>
              <h2 style={{
                fontSize: 28, fontWeight: 700, fontFamily: "Rajdhani",
                color: "#E8F0FF", marginBottom: 6, letterSpacing: "0.3px",
              }}>
                Secure Sign In
              </h2>
              <p style={{ fontSize: 13, color: "#4A5E8A" }}>
                Role-based access control · All sessions encrypted
              </p>
            </div>

            {/* Form fields */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

              {/* Email */}
              <div>
                <label style={{
                  fontSize: 11, color: "#7A90C0", letterSpacing: "0.5px",
                  marginBottom: 7, display: "block", textTransform: "uppercase",
                }}>
                  Email Address
                </label>
                <input
                  className="login-input"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                />
              </div>

              {/* Password */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                  <label style={{ fontSize: 11, color: "#7A90C0", letterSpacing: "0.5px", textTransform: "uppercase" }}>
                    Password
                  </label>
                  <span style={{ fontSize: 11, color: "#00D4FF", cursor: "pointer" }}>
                    Forgot password?
                  </span>
                </div>
                <input
                  className="login-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                />
              </div>

              {/* Error */}
              {error && (
                <div style={{
                  background: "rgba(255,77,106,0.08)",
                  border: "1px solid rgba(255,77,106,0.25)",
                  borderRadius: 7, padding: "10px 14px",
                  fontSize: 12, color: "#FF4D6A",
                  display: "flex", gap: 8, alignItems: "center",
                }}>
                  <span>⚠</span> {error}
                </div>
              )}

              {/* Sign In button */}
              <button
                onClick={handleLogin}
                disabled={loading}
                style={{
                  width: "100%", padding: "13px",
                  background: loading
                    ? "rgba(0,212,255,0.2)"
                    : "linear-gradient(135deg, #00D4FF, #0088CC)",
                  border: "none", borderRadius: 8, cursor: loading ? "not-allowed" : "pointer",
                  fontSize: 14, fontWeight: 700, color: loading ? "#00D4FF" : "#0A0E1A",
                  fontFamily: "Rajdhani", letterSpacing: "1px", textTransform: "uppercase",
                  marginTop: 4,
                  boxShadow: loading ? "none" : "0 4px 20px rgba(0,212,255,0.3)",
                  transition: "all 0.2s",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}>
                {loading ? (
                  <>
                    <span style={{ fontSize: 12, animation: "spin 1s linear infinite" }}>⟳</span>
                    Authenticating…
                  </>
                ) : "Sign In →"}
              </button>

              {/* Register */}
              <div style={{ textAlign: "center", fontSize: 12, color: "#4A5E8A" }}>
                Don't have an account?{" "}
                <span
                  onClick={onRegister}
                  style={{ color: "#00D4FF", cursor: "pointer", fontWeight: 600 }}>
                  Register here
                </span>
              </div>
            </div>

            {/* Divider */}
            <div style={{
              display: "flex", alignItems: "center", gap: 14,
              margin: "28px 0 20px",
            }}>
              <div style={{ flex: 1, height: 1, background: "#1E2D50" }} />
              <span style={{ fontSize: 11, color: "#2A3A5A", letterSpacing: "1px" }}>DEMO ACCOUNTS</span>
              <div style={{ flex: 1, height: 1, background: "#1E2D50" }} />
            </div>

            {/* Demo accounts */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Internal User", role: "Full Access",    email: "alice@nexgile.com", pw: "admin123", color: "#00D4FF", icon: "🏭" },
                { label: "Customer",      role: "Limited Access", email: "bob@customer.com",  pw: "cust123",  color: "#8B5CF6", icon: "🤝" },
              ].map(acc => (
                <div key={acc.email} style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "12px 14px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid #1A2444",
                  borderRadius: 8,
                  transition: "border-color 0.15s",
                }}>
                  {/* Icon */}
                  <div style={{
                    width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                    background: `${acc.color}18`,
                    border: `1px solid ${acc.color}33`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16,
                  }}>
                    {acc.icon}
                  </div>
                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "#C0D0F0" }}>{acc.label}</span>
                      <span style={{
                        fontSize: 9, padding: "2px 7px", borderRadius: 10,
                        background: `${acc.color}15`, border: `1px solid ${acc.color}30`,
                        color: acc.color, textTransform: "uppercase", letterSpacing: "0.5px",
                      }}>
                        {acc.role}
                      </span>
                    </div>
                    <div style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#3A5070" }}>
                      {acc.email}
                    </div>
                  </div>
                  {/* Use button */}
                  <button
                    className="use-btn"
                    onClick={() => { setEmail(acc.email); setPassword(acc.pw); setError(""); }}
                    style={{
                      padding: "6px 16px", fontSize: 11, fontWeight: 600,
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid #1E2D50",
                      borderRadius: 6, cursor: "pointer",
                      color: "#7A90C0", fontFamily: "Exo 2",
                      transition: "all 0.15s",
                    }}>
                    Use
                  </button>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div style={{ marginTop: 36, fontSize: 11, color: "#1A2840", textAlign: "center" }}>
              Nexgile · FactoryIQ Manufacturing Excellence Portal · v2.4
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;

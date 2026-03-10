// =============================================================
// src/pages/auth/RegisterPage.jsx
// Split-screen register — form left, visual right (mirrors login)
// Multi-step: (1) Account type  (2) Personal info  (3) Security
// Inline validation, no alert(), animated step transitions
// =============================================================

import { useState } from "react";

const DEPARTMENTS = {
  customer: [
    "Engineering",
    "Supply Chain/Procurement",
    "Quality/Compliance",
    "Program/Project Management",
    "After-Sales/Service",
  ],
  internal: [
    "Customer Success/Account Team",
    "Production Planning",
    "Manufacturing Ops",
    "Quality Engineering",
    "Logistics/Supply Chain",
    "Service/Repair",
  ],
};

const ACCESS_FEATURES = {
  customer: [
    { icon: "📋", text: "Program status & milestone visibility" },
    { icon: "📦", text: "Supply chain & shipment tracking" },
    { icon: "🔧", text: "RMA submission & warranty management" },
    { icon: "📄", text: "Document access & collaboration threads" },
  ],
  internal: [
    { icon: "⚙️", text: "Production line management & work orders" },
    { icon: "✅", text: "NCR/CAPA, SPC analytics & audit tools" },
    { icon: "🌐", text: "Full supply chain & inventory control" },
    { icon: "📊", text: "Executive analytics & self-serve reports" },
  ],
};

// ── Field component ───────────────────────────────────────────
const Field = ({ label, error, children }) => (
  <div>
    <label style={{
      fontSize: 11, color: error ? "#FF4D6A" : "#7A90C0",
      textTransform: "uppercase", letterSpacing: "0.5px",
      marginBottom: 7, display: "block", transition: "color 0.2s",
    }}>
      {label}
    </label>
    {children}
    {error && (
      <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 5, display: "flex", gap: 5, alignItems: "center" }}>
        <span>⚠</span> {error}
      </div>
    )}
  </div>
);

// ── Step indicator ────────────────────────────────────────────
const StepDots = ({ current, total }) => (
  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 32 }}>
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} style={{
        height: 3, borderRadius: 2,
        width: i === current ? 24 : 12,
        background: i <= current ? "#00D4FF" : "#1E2D50",
        transition: "all 0.3s ease",
      }} />
    ))}
    <span style={{ fontSize: 11, color: "#4A5E8A", marginLeft: 4 }}>
      Step {current + 1} of {total}
    </span>
  </div>
);

// ── Password strength ─────────────────────────────────────────
const strength = (pw) => {
  if (!pw) return { score: 0, label: "", color: "#1E2D50" };
  let s = 0;
  if (pw.length >= 8)             s++;
  if (/[A-Z]/.test(pw))           s++;
  if (/[0-9]/.test(pw))           s++;
  if (/[^A-Za-z0-9]/.test(pw))    s++;
  const map = [
    { label: "Weak",     color: "#FF4D6A" },
    { label: "Fair",     color: "#FFB800" },
    { label: "Good",     color: "#00D4FF" },
    { label: "Strong",   color: "#00E5A0" },
    { label: "Strong",   color: "#00E5A0" },
  ];
  return { score: s, ...map[s] };
};

// ════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════════════════════
const RegisterPage = ({ onBack, onRegister }) => {
  const [step,    setStep]    = useState(0);   // 0 = role, 1 = info, 2 = security
  const [success, setSuccess] = useState(false);
  const [errors,  setErrors]  = useState({});
  const [form,    setForm]    = useState({
    role: "", department: "",
    name: "", email: "", company: "",
    password: "", confirm: "",
  });

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: "" }));
  };

  const pw = strength(form.password);

  // ── Validate per-step ────────────────────────────────────
  const validate = () => {
    const e = {};
    if (step === 0) {
      if (!form.role)       e.role       = "Please select an account type";
      if (!form.department) e.department = "Please select your department";
    }
    if (step === 1) {
      if (!form.name)  e.name  = "Full name is required";
      if (!form.email) e.email = "Email address is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email address";
    }
    if (step === 2) {
      if (!form.password)              e.password = "Password is required";
      else if (form.password.length < 8) e.password = "Password must be at least 8 characters";
      if (form.password !== form.confirm) e.confirm = "Passwords don't match";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (!validate()) return;
    if (step < 2) { setStep(s => s + 1); return; }
    // Final submit
    setSuccess(true);
    setTimeout(() => {
      const initials = form.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
      onRegister({ id: Date.now(), name: form.name, email: form.email, password: form.password, role: form.role, department: form.department, avatar: initials });
    }, 1800);
  };

  const roleColor = form.role === "internal" ? "#00D4FF" : form.role === "customer" ? "#8B5CF6" : "#4A5E8A";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&family=Exo+2:wght@400;600;700&family=Share+Tech+Mono&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeInLeft {
          from { opacity: 0; transform: translateX(-18px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(18px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseOrb {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50%       { opacity: 0.9; transform: scale(1.06); }
        }
        @keyframes gridScroll {
          from { background-position: 0 0; }
          to   { background-position: 40px 40px; }
        }
        @keyframes scanDown {
          0%   { top: -15%; opacity: 0; }
          10%  { opacity: 0.5; }
          90%  { opacity: 0.2; }
          100% { top: 110%; opacity: 0; }
        }
        @keyframes successPop {
          0%   { transform: scale(0.6); opacity: 0; }
          70%  { transform: scale(1.1); }
          100% { transform: scale(1);   opacity: 1; }
        }
        .reg-input {
          width: 100%;
          background: rgba(255,255,255,0.03);
          border: 1px solid #1E2D50;
          border-radius: 8px;
          padding: 12px 14px;
          color: #E8F0FF;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          font-family: 'Exo 2', sans-serif;
        }
        .reg-input:focus {
          border-color: rgba(0,212,255,0.45);
          box-shadow: 0 0 0 3px rgba(0,212,255,0.07);
        }
        .reg-input::placeholder { color: #2A3A5A; }
        .reg-input.err { border-color: rgba(255,77,106,0.5); }
        .reg-select {
          width: 100%;
          background: rgba(255,255,255,0.03);
          border: 1px solid #1E2D50;
          border-radius: 8px;
          padding: 12px 14px;
          color: #E8F0FF;
          font-size: 14px;
          outline: none;
          cursor: pointer;
          font-family: 'Exo 2', sans-serif;
          transition: border-color 0.2s;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%234A5E8A' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
        }
        .reg-select:focus { border-color: rgba(0,212,255,0.45); }
        .reg-select option { background: #0F1628; color: #E8F0FF; }
        .role-card { transition: all 0.2s; cursor: pointer; }
        .role-card:hover { transform: translateY(-2px); }
        .next-btn { transition: all 0.2s; }
        .next-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 28px rgba(0,212,255,0.4) !important; }
        .back-link { transition: color 0.15s; }
        .back-link:hover { color: #00D4FF !important; }
      `}</style>

      <div style={{ minHeight: "100vh", display: "flex", background: "#0A0E1A", fontFamily: "'Exo 2', sans-serif" }}>

        {/* ══════════════════════════════════════
            LEFT PANEL — Form
        ══════════════════════════════════════ */}
        <div style={{
          flex: 1,
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "48px 40px", position: "relative", overflow: "hidden",
        }}>
          {/* Subtle bg orb */}
          <div style={{
            position: "absolute", width: 500, height: 500, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 65%)",
            top: "-10%", left: "-15%", pointerEvents: "none",
            animation: "pulseOrb 7s ease-in-out infinite",
          }} />

          <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1, animation: "fadeInLeft 0.5s ease 0.1s both" }}>

            {/* Logo + back */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 36 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 32, height: 32, background: "linear-gradient(135deg, #00D4FF, #0055AA)",
                  borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 0 16px rgba(0,212,255,0.3)",
                }}>
                  <span style={{ fontSize: 14, fontWeight: 900, color: "#0A0E1A", fontFamily: "Rajdhani" }}>N</span>
                </div>
                <span style={{ fontSize: 16, fontWeight: 700, fontFamily: "Rajdhani", color: "#E8F0FF", letterSpacing: "1.5px" }}>NEXGILE</span>
              </div>
              <span className="back-link" onClick={onBack} style={{ fontSize: 12, color: "#4A5E8A", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                ← Back to Sign In
              </span>
            </div>

            {/* Heading */}
            <div style={{ marginBottom: 8 }}>
              <h2 style={{ fontSize: 26, fontWeight: 700, fontFamily: "Rajdhani", color: "#E8F0FF", letterSpacing: "0.3px" }}>
                Create Account
              </h2>
              <p style={{ fontSize: 13, color: "#4A5E8A", marginTop: 5 }}>
                {step === 0 && "Choose your role to configure the right access level"}
                {step === 1 && "Tell us about yourself"}
                {step === 2 && "Secure your account with a strong password"}
              </p>
            </div>

            {/* Step indicator */}
            <div style={{ marginTop: 20 }}>
              <StepDots current={step} total={3} />
            </div>

            {/* ── Success screen ── */}
            {success ? (
              <div style={{
                textAlign: "center", padding: "40px 0",
                animation: "fadeInUp 0.4s ease",
              }}>
                <div style={{
                  width: 72, height: 72, borderRadius: "50%", margin: "0 auto 20px",
                  background: "rgba(0,229,160,0.12)", border: "2px solid #00E5A0",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  animation: "successPop 0.5s ease",
                }}>
                  <span style={{ fontSize: 30, color: "#00E5A0" }}>✓</span>
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#00E5A0", fontFamily: "Rajdhani", marginBottom: 8 }}>
                  Account Created!
                </div>
                <div style={{ fontSize: 13, color: "#7A90C0" }}>Welcome to FactoryIQ, {form.name.split(" ")[0]}.</div>
                <div style={{ fontSize: 12, color: "#4A5E8A", marginTop: 6 }}>Redirecting to your dashboard…</div>
              </div>

            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                {/* ── STEP 0: Role + Department ── */}
                {step === 0 && (
                  <>
                    <Field label="Account Type" error={errors.role}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 2 }}>
                        {[
                          { value: "customer", label: "Customer",      icon: "🤝", sub: "External partner access",  color: "#8B5CF6" },
                          { value: "internal", label: "Internal Staff", icon: "🏭", sub: "Full platform access",     color: "#00D4FF" },
                        ].map(r => (
                          <div
                            key={r.value}
                            className="role-card"
                            onClick={() => { set("role", r.value); set("department", ""); }}
                            style={{
                              padding: "16px 14px", borderRadius: 10, textAlign: "center",
                              background: form.role === r.value ? `${r.color}12` : "rgba(255,255,255,0.02)",
                              border: `2px solid ${form.role === r.value ? r.color : "#1E2D50"}`,
                              boxShadow: form.role === r.value ? `0 0 20px ${r.color}22` : "none",
                            }}>
                            <div style={{ fontSize: 24, marginBottom: 8 }}>{r.icon}</div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: form.role === r.value ? r.color : "#C0D0F0", fontFamily: "Rajdhani" }}>
                              {r.label}
                            </div>
                            <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 3 }}>{r.sub}</div>
                          </div>
                        ))}
                      </div>
                    </Field>

                    <Field label="Department" error={errors.department}>
                      <select
                        className={`reg-select ${errors.department ? "err" : ""}`}
                        value={form.department}
                        onChange={e => set("department", e.target.value)}
                        disabled={!form.role}>
                        <option value="">— Select department —</option>
                        {(DEPARTMENTS[form.role] || []).map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </Field>

                    {/* Access preview */}
                    {form.role && (
                      <div style={{
                        background: "rgba(0,212,255,0.04)", border: "1px solid rgba(0,212,255,0.12)",
                        borderRadius: 8, padding: "14px 16px",
                        animation: "fadeInUp 0.3s ease",
                      }}>
                        <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10 }}>
                          You'll have access to
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                          {ACCESS_FEATURES[form.role].map((f, i) => (
                            <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "#C0D0F0" }}>
                              <span>{f.icon}</span> {f.text}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* ── STEP 1: Personal Info ── */}
                {step === 1 && (
                  <>
                    <Field label="Full Name *" error={errors.name}>
                      <input
                        className={`reg-input ${errors.name ? "err" : ""}`}
                        placeholder="John Smith"
                        value={form.name}
                        onChange={e => set("name", e.target.value)} />
                    </Field>

                    <Field label="Email Address *" error={errors.email}>
                      <input
                        className={`reg-input ${errors.email ? "err" : ""}`}
                        type="email" placeholder="john@company.com"
                        value={form.email}
                        onChange={e => set("email", e.target.value)} />
                    </Field>

                    <Field label="Company / Organisation">
                      <input
                        className="reg-input"
                        placeholder="e.g. TechCorp Ltd"
                        value={form.company}
                        onChange={e => set("company", e.target.value)} />
                    </Field>

                    {/* Role summary chip */}
                    <div style={{
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "10px 14px",
                      background: `${roleColor}0D`, border: `1px solid ${roleColor}25`,
                      borderRadius: 8, fontSize: 12, color: "#7A90C0",
                    }}>
                      <span style={{ fontSize: 14 }}>{form.role === "internal" ? "🏭" : "🤝"}</span>
                      Registering as <strong style={{ color: roleColor, marginLeft: 3 }}>
                        {form.role === "internal" ? "Internal Staff" : "Customer"} · {form.department}
                      </strong>
                      <span
                        onClick={() => setStep(0)}
                        style={{ marginLeft: "auto", color: "#4A5E8A", cursor: "pointer", fontSize: 11 }}>
                        Change
                      </span>
                    </div>
                  </>
                )}

                {/* ── STEP 2: Password ── */}
                {step === 2 && (
                  <>
                    <Field label="Password *" error={errors.password}>
                      <input
                        className={`reg-input ${errors.password ? "err" : ""}`}
                        type="password" placeholder="Min. 8 characters"
                        value={form.password}
                        onChange={e => set("password", e.target.value)} />
                    </Field>

                    {/* Strength meter */}
                    {form.password && (
                      <div style={{ marginTop: -8 }}>
                        <div style={{ display: "flex", gap: 4, marginBottom: 5 }}>
                          {[0,1,2,3].map(i => (
                            <div key={i} style={{
                              flex: 1, height: 3, borderRadius: 2,
                              background: i < pw.score ? pw.color : "#1E2D50",
                              transition: "background 0.3s",
                            }} />
                          ))}
                        </div>
                        <div style={{ fontSize: 11, color: pw.color }}>{pw.label} password</div>
                      </div>
                    )}

                    <Field label="Confirm Password *" error={errors.confirm}>
                      <input
                        className={`reg-input ${errors.confirm ? "err" : ""}`}
                        type="password" placeholder="Repeat password"
                        value={form.confirm}
                        onChange={e => set("confirm", e.target.value)} />
                    </Field>

                    {/* Requirements */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                      {[
                        { label: "At least 8 characters",           met: form.password.length >= 8     },
                        { label: "One uppercase letter",            met: /[A-Z]/.test(form.password)   },
                        { label: "One number",                      met: /[0-9]/.test(form.password)   },
                        { label: "Passwords match",                 met: form.password && form.password === form.confirm },
                      ].map(r => (
                        <div key={r.label} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 11, color: r.met ? "#00E5A0" : "#4A5E8A" }}>
                          <span>{r.met ? "✓" : "○"}</span> {r.label}
                        </div>
                      ))}
                    </div>

                    {/* Summary chip */}
                    <div style={{
                      padding: "10px 14px",
                      background: `${roleColor}0D`, border: `1px solid ${roleColor}25`,
                      borderRadius: 8, fontSize: 12, color: "#7A90C0",
                    }}>
                      <span style={{ fontSize: 14, marginRight: 8 }}>{form.role === "internal" ? "🏭" : "🤝"}</span>
                      <strong style={{ color: roleColor }}>{form.name}</strong> · {form.email}
                    </div>
                  </>
                )}

                {/* ── Nav buttons ── */}
                <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                  {step > 0 && (
                    <button
                      onClick={() => setStep(s => s - 1)}
                      style={{
                        padding: "12px 20px", borderRadius: 8, cursor: "pointer",
                        background: "rgba(255,255,255,0.04)", border: "1px solid #1E2D50",
                        color: "#7A90C0", fontSize: 13, fontFamily: "'Exo 2', sans-serif",
                        transition: "all 0.15s",
                      }}>
                      ← Back
                    </button>
                  )}
                  <button
                    className="next-btn"
                    onClick={handleNext}
                    style={{
                      flex: 1, padding: "13px",
                      background: "linear-gradient(135deg, #00D4FF, #0088CC)",
                      border: "none", borderRadius: 8, cursor: "pointer",
                      fontSize: 14, fontWeight: 700, color: "#0A0E1A",
                      fontFamily: "Rajdhani", letterSpacing: "1px", textTransform: "uppercase",
                      boxShadow: "0 4px 20px rgba(0,212,255,0.25)",
                    }}>
                    {step < 2 ? "Continue →" : "Create Account →"}
                  </button>
                </div>

                {step === 0 && (
                  <div style={{ textAlign: "center", fontSize: 12, color: "#4A5E8A" }}>
                    Already have an account?{" "}
                    <span onClick={onBack} style={{ color: "#00D4FF", cursor: "pointer", fontWeight: 600 }}>Sign in</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ══════════════════════════════════════
            RIGHT PANEL — Visual
        ══════════════════════════════════════ */}
        <div style={{
          flex: "0 0 48%", position: "relative",
          background: "#080C18", borderLeft: "1px solid #1E2D50",
          overflow: "hidden", display: "flex", flexDirection: "column",
          padding: "52px 52px",
        }}>
          {/* Animated grid */}
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            backgroundImage: `
              linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
            animation: "gridScroll 8s linear infinite",
          }} />
          {/* Scan line */}
          <div style={{
            position: "absolute", left: 0, right: 0, height: 140,
            background: "linear-gradient(180deg, transparent, rgba(139,92,246,0.04), transparent)",
            animation: "scanDown 9s ease-in-out infinite 1s",
            pointerEvents: "none",
          }} />
          {/* Orbs */}
          <div style={{
            position: "absolute", width: 500, height: 500, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139,92,246,0.09) 0%, transparent 65%)",
            top: -160, right: -160, pointerEvents: "none",
            animation: "pulseOrb 7s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute", width: 360, height: 360, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 65%)",
            bottom: -80, left: -80, pointerEvents: "none",
            animation: "pulseOrb 9s ease-in-out infinite 3s",
          }} />

          <div style={{ position: "relative", zIndex: 1, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>

            {/* Dynamic content based on step/role */}
            <div style={{ animation: "fadeInRight 0.4s ease" }}>

              <div style={{ marginBottom: 40 }}>
                <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", letterSpacing: "2px", marginBottom: 12 }}>
                  {step === 0 ? "Choose your journey" : step === 1 ? "Your workspace awaits" : "Almost there"}
                </div>
                <h2 style={{ fontSize: 32, fontWeight: 700, fontFamily: "Rajdhani", color: "#E8F0FF", lineHeight: 1.2, marginBottom: 14 }}>
                  {step === 0 && <>One platform,<br /><span style={{ background: "linear-gradient(90deg, #8B5CF6, #00D4FF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>two access tiers</span></>}
                  {step === 1 && <>Built for<br /><span style={{ background: "linear-gradient(90deg, #00D4FF, #8B5CF6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>precision teams</span></>}
                  {step === 2 && <>Enterprise-grade<br /><span style={{ background: "linear-gradient(90deg, #00E5A0, #00D4FF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>security first</span></>}
                </h2>
                <p style={{ fontSize: 13, color: "#4A5E8A", lineHeight: 1.7, maxWidth: 340 }}>
                  {step === 0 && "Customer accounts provide program visibility and collaboration tools. Internal accounts unlock full production, quality and analytics capabilities."}
                  {step === 1 && "Your profile connects you to the right programs, suppliers, and teams. Every role has a tailored view of the data that matters most to them."}
                  {step === 2 && "All data is encrypted in transit and at rest. Session tokens expire automatically. Access is logged and auditable by your administrator."}
                </p>
              </div>

              {/* Visual cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {(step === 0
                  ? [
                      { icon: "🔐", title: "Role-based access",    desc: "Each role sees only the data relevant to their work" },
                      { icon: "🔗", title: "Live program linking",  desc: "Automatically connected to your customer programs"   },
                      { icon: "🔔", title: "Smart notifications",   desc: "Alerts tailored to your role and subscriptions"      },
                    ]
                  : step === 1
                  ? [
                      { icon: "⚡", title: "Instant activation",   desc: "Access granted immediately after registration"       },
                      { icon: "📱", title: "Works everywhere",      desc: "Desktop, tablet and mobile-optimised interface"      },
                      { icon: "🤝", title: "Team collaboration",    desc: "Shared threads, documents and approval workflows"    },
                    ]
                  : [
                      { icon: "🛡️", title: "256-bit encryption",   desc: "All communications secured with TLS 1.3"             },
                      { icon: "🔑", title: "Session management",    desc: "Auto-expiring tokens with re-auth on sensitive ops"  },
                      { icon: "📋", title: "Audit logging",         desc: "Full activity trail for compliance reporting"        },
                    ]
                ).map((card, i) => (
                  <div key={i} style={{
                    display: "flex", gap: 14, alignItems: "flex-start",
                    padding: "14px 16px",
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid #1A2444",
                    borderRadius: 9,
                    animation: `fadeInRight 0.4s ease ${i * 0.08 + 0.2}s both`,
                  }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                      background: "rgba(0,212,255,0.08)",
                      border: "1px solid rgba(0,212,255,0.15)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 16,
                    }}>
                      {card.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF", fontFamily: "Rajdhani" }}>{card.title}</div>
                      <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 3, lineHeight: 1.5 }}>{card.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div style={{ position: "relative", zIndex: 1, marginTop: 28, fontSize: 11, color: "#1E2D50", letterSpacing: "0.5px" }}>
            Nexgile · FactoryIQ Manufacturing Excellence Portal · v2.4
          </div>
        </div>
      </div>
    </>
  );
};

export default RegisterPage;

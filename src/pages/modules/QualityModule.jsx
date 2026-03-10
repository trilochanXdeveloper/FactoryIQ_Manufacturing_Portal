// =============================================================
// src/pages/modules/QualityModule.jsx
// Quality Management — NCR/CAPA, certifications, SPC, audits
// FIXED:
//   • + Add Certificate  → modal form, adds to live cert list
//   • + Schedule Audit   → modal form, adds to live audit list
//   • View (audit)       → detail modal showing full audit info
// =============================================================

import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { KPICard, SectionHeader, SearchBar, MiniChart, Modal } from "../../components/ui/UIComponents";
import StatusTag from "../../components/ui/StatusTag";
import { MOCK_NCRS, MOCK_CERTIFICATIONS } from "../../data/mockData";

// ── Reusable labelled field ──────────────────────────────────
const Field = ({ label, children }) => (
  <div>
    <label style={{
      fontSize: 11, color: "#7A90C0", textTransform: "uppercase",
      letterSpacing: "0.5px", marginBottom: 6, display: "block",
    }}>
      {label}
    </label>
    {children}
  </div>
);

// ── Success screen ───────────────────────────────────────────
const SuccessScreen = ({ message }) => (
  <div style={{ textAlign: "center", padding: "28px 0" }}>
    <div style={{
      width: 56, height: 56, borderRadius: "50%",
      background: "rgba(0,229,160,0.15)",
      border: "2px solid #00E5A0",
      display: "flex", alignItems: "center", justifyContent: "center",
      margin: "0 auto 16px",
    }}>
      <span style={{ fontSize: 24, color: "#00E5A0" }}>✓</span>
    </div>
    <div style={{ fontSize: 16, fontWeight: 700, color: "#00E5A0", fontFamily: "Rajdhani", marginBottom: 6 }}>
      {message}
    </div>
    <div style={{ fontSize: 12, color: "#7A90C0" }}>Updating list…</div>
  </div>
);

// ════════════════════════════════════════════════════════════
// ADD CERTIFICATE MODAL
// ════════════════════════════════════════════════════════════
const AddCertModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({
    standard: "", scope: "", body: "", issued: "", expiry: "",
    sites: [], status: "Active",
  });
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleSite = (site) => {
    setForm(f => ({
      ...f,
      sites: f.sites.includes(site)
        ? f.sites.filter(s => s !== site)
        : [...f.sites, site],
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.standard) e.standard = "Standard name is required";
    if (!form.scope)    e.scope    = "Scope is required";
    if (!form.body)     e.body     = "Certifying body is required";
    if (!form.issued)   e.issued   = "Issue date is required";
    if (!form.expiry)   e.expiry   = "Expiry date is required";
    if (form.sites.length === 0) e.sites = "Select at least one site";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSuccess(true);
    setTimeout(() => {
      onAdd({
        id:       `CERT${String(Date.now()).slice(-4)}`,
        standard: form.standard,
        scope:    form.scope,
        body:     form.body,
        issued:   form.issued,
        expiry:   form.expiry,
        sites:    form.sites,
        status:   form.status,
      });
      onClose();
    }, 1200);
  };

  return (
    <Modal title="Add New Certificate" onClose={onClose}>
      {success ? <SuccessScreen message="Certificate Added!" /> : (
        <div style={{ display: "grid", gap: 14 }}>

          {/* Standard name */}
          <Field label="Standard / Certification Name *">
            <input placeholder="e.g. ISO 9001:2015, AS9100D, IATF 16949…"
              value={form.standard} onChange={e => set("standard", e.target.value)}
              style={{ borderColor: errors.standard ? "#FF4D6A" : undefined }} />
            {errors.standard && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.standard}</div>}
          </Field>

          {/* Scope */}
          <Field label="Scope *">
            <input placeholder="e.g. Quality Management, Aerospace Quality…"
              value={form.scope} onChange={e => set("scope", e.target.value)}
              style={{ borderColor: errors.scope ? "#FF4D6A" : undefined }} />
            {errors.scope && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.scope}</div>}
          </Field>

          {/* Certifying body */}
          <Field label="Certifying Body *">
            <input placeholder="e.g. DNV GL, TÜV SÜD, Bureau Veritas, IPC…"
              value={form.body} onChange={e => set("body", e.target.value)}
              style={{ borderColor: errors.body ? "#FF4D6A" : undefined }} />
            {errors.body && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.body}</div>}
          </Field>

          {/* Issued + Expiry side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Issue Date *">
              <input type="date" value={form.issued} onChange={e => set("issued", e.target.value)}
                style={{ borderColor: errors.issued ? "#FF4D6A" : undefined }} />
              {errors.issued && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.issued}</div>}
            </Field>
            <Field label="Expiry Date *">
              <input type="date" value={form.expiry} onChange={e => set("expiry", e.target.value)}
                style={{ borderColor: errors.expiry ? "#FF4D6A" : undefined }} />
              {errors.expiry && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.expiry}</div>}
            </Field>
          </div>

          {/* Sites checkboxes */}
          <Field label="Applicable Sites *">
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
              {["Plant A", "Plant B", "Plant C"].map(site => (
                <div key={site}
                  onClick={() => toggleSite(site)}
                  style={{
                    padding: "7px 16px", borderRadius: 6, cursor: "pointer", fontSize: 13,
                    background: form.sites.includes(site) ? "rgba(0,212,255,0.15)" : "#0A0E1A",
                    border: `1px solid ${form.sites.includes(site) ? "#00D4FF" : "#1E2D50"}`,
                    color: form.sites.includes(site) ? "#00D4FF" : "#7A90C0",
                    transition: "all 0.15s",
                  }}>
                  {form.sites.includes(site) ? "✓ " : ""}{site}
                </div>
              ))}
            </div>
            {errors.sites && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 6 }}>{errors.sites}</div>}
          </Field>

          {/* Status */}
          <Field label="Status">
            <select value={form.status} onChange={e => set("status", e.target.value)}>
              <option value="Active">Active</option>
              <option value="Expiring Soon">Expiring Soon</option>
              <option value="Expired">Expired</option>
            </select>
          </Field>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn-primary"   onClick={handleSubmit} style={{ flex: 1, padding: "11px" }}>
              ✚ Add Certificate
            </button>
            <button className="btn-secondary" onClick={onClose} style={{ padding: "11px 20px" }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// SCHEDULE AUDIT MODAL
// ════════════════════════════════════════════════════════════
const ScheduleAuditModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({
    type: "Internal", scope: "", auditor: "", date: "", program: "",
    standard: "", notes: "",
  });
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.scope)   e.scope   = "Audit scope is required";
    if (!form.auditor) e.auditor = "Auditor name is required";
    if (!form.date)    e.date    = "Date is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSuccess(true);
    setTimeout(() => {
      const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      onAdd({
        id:       `AUD-${today}-${String(Math.floor(Math.random() * 900) + 100)}`,
        type:     form.type,
        scope:    form.scope,
        auditor:  form.auditor,
        date:     form.date,
        program:  form.program,
        standard: form.standard,
        notes:    form.notes,
        status:   "Scheduled",
        findings: 0,
      });
      onClose();
    }, 1200);
  };

  return (
    <Modal title="Schedule New Audit" onClose={onClose}>
      {success ? <SuccessScreen message="Audit Scheduled!" /> : (
        <div style={{ display: "grid", gap: 14 }}>

          {/* Type */}
          <Field label="Audit Type">
            <div style={{ display: "flex", gap: 10 }}>
              {["Internal", "Customer", "Third-Party"].map(t => (
                <div key={t} onClick={() => set("type", t)}
                  style={{
                    flex: 1, padding: "8px 0", textAlign: "center",
                    borderRadius: 6, cursor: "pointer", fontSize: 12,
                    background: form.type === t ? "rgba(0,212,255,0.15)" : "#0A0E1A",
                    border: `1px solid ${form.type === t ? "#00D4FF" : "#1E2D50"}`,
                    color: form.type === t ? "#00D4FF" : "#7A90C0",
                    transition: "all 0.15s",
                  }}>
                  {t}
                </div>
              ))}
            </div>
          </Field>

          {/* Scope */}
          <Field label="Audit Scope *">
            <input placeholder="e.g. SMT Process Audit, ISO 9001 Surveillance…"
              value={form.scope} onChange={e => set("scope", e.target.value)}
              style={{ borderColor: errors.scope ? "#FF4D6A" : undefined }} />
            {errors.scope && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.scope}</div>}
          </Field>

          {/* Auditor + Date side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Lead Auditor *">
              <input placeholder="e.g. Sarah Kim, DNV GL…"
                value={form.auditor} onChange={e => set("auditor", e.target.value)}
                style={{ borderColor: errors.auditor ? "#FF4D6A" : undefined }} />
              {errors.auditor && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.auditor}</div>}
            </Field>
            <Field label="Scheduled Date *">
              <input type="date" value={form.date} onChange={e => set("date", e.target.value)}
                style={{ borderColor: errors.date ? "#FF4D6A" : undefined }} />
              {errors.date && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.date}</div>}
            </Field>
          </div>

          {/* Program + Standard side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Related Program (optional)">
              <input placeholder="e.g. Alpha-X Drive Controller"
                value={form.program} onChange={e => set("program", e.target.value)} />
            </Field>
            <Field label="Standard / Cert Reference (optional)">
              <input placeholder="e.g. ISO 9001:2015"
                value={form.standard} onChange={e => set("standard", e.target.value)} />
            </Field>
          </div>

          {/* Notes */}
          <Field label="Notes (optional)">
            <textarea rows={2} placeholder="Checklist references, preparation notes…"
              value={form.notes} onChange={e => set("notes", e.target.value)}
              style={{ resize: "vertical" }} />
          </Field>

          {/* Info strip */}
          <div style={{
            background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.15)",
            borderRadius: 6, padding: "10px 14px", fontSize: 12, color: "#7A90C0",
          }}>
            📋 Audit will be created with status <strong style={{ color: "#00D4FF" }}>Scheduled</strong> and 0 findings.
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn-primary"   onClick={handleSubmit} style={{ flex: 1, padding: "11px" }}>
              ✚ Schedule Audit
            </button>
            <button className="btn-secondary" onClick={onClose} style={{ padding: "11px 20px" }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// VIEW AUDIT DETAIL MODAL
// ════════════════════════════════════════════════════════════
const ViewAuditModal = ({ audit, onClose }) => {
  const typeColor = audit.type === "Internal" ? "#00D4FF"
    : audit.type === "Customer" ? "#8B5CF6" : "#FF7A35";

  const statusColor = audit.status === "Scheduled" ? "#00D4FF"
    : audit.status === "Closed" ? "#00E5A0" : "#FFB800";

  return (
    <Modal title="Audit Detail" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Header strip */}
        <div style={{
          background: "#0A0E1A", borderRadius: 8, padding: "16px 20px",
          border: "1px solid #1E2D50",
          display: "flex", justifyContent: "space-between", alignItems: "flex-start",
        }}>
          <div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6 }}>
              <span style={{
                fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 12,
                background: `${typeColor}22`, border: `1px solid ${typeColor}55`,
                color: typeColor, textTransform: "uppercase", letterSpacing: "0.5px",
              }}>{audit.type}</span>
              <span style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#4A5E8A" }}>{audit.id}</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani" }}>
              {audit.scope}
            </div>
            <div style={{ fontSize: 12, color: "#7A90C0", marginTop: 4 }}>
              {audit.auditor} · {audit.date}
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "#4A5E8A", marginBottom: 4 }}>Status</div>
            <StatusTag status={audit.status} />
          </div>
        </div>

        {/* Key stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[
            { label: "Findings",     value: audit.findings,         color: audit.findings > 0 ? "#FFB800" : "#00E5A0" },
            { label: "Audit Type",   value: audit.type,             color: typeColor    },
            { label: "Status",       value: audit.status,           color: statusColor  },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              background: "#0A0E1A", borderRadius: 8, padding: "14px 16px", textAlign: "center",
              border: "1px solid #1E2D50",
            }}>
              <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color, fontFamily: "Rajdhani" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Audit details grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { label: "Lead Auditor",  value: audit.auditor  },
            { label: "Scheduled Date",value: audit.date     },
            { label: "Related Program",value: audit.program  || "—" },
            { label: "Standard Ref",  value: audit.standard || "—" },
          ].map(({ label, value }) => (
            <div key={label} style={{
              background: "#0A0E1A", borderRadius: 8, padding: "12px 16px",
              border: "1px solid #1E2D50",
            }}>
              <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 13, color: "#C0D0F0" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Notes (if any) */}
        {audit.notes && (
          <div style={{
            background: "#0A0E1A", borderRadius: 8, padding: "14px 16px",
            border: "1px solid #1E2D50",
          }}>
            <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>Notes</div>
            <div style={{ fontSize: 13, color: "#C0D0F0", lineHeight: 1.6 }}>{audit.notes}</div>
          </div>
        )}

        {/* Findings section */}
        <div style={{
          background: audit.findings > 0 ? "rgba(255,184,0,0.06)" : "rgba(0,229,160,0.06)",
          border: `1px solid ${audit.findings > 0 ? "rgba(255,184,0,0.2)" : "rgba(0,229,160,0.2)"}`,
          borderRadius: 8, padding: "14px 16px",
        }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: audit.findings > 0 ? "#FFB800" : "#00E5A0", marginBottom: 8 }}>
            {audit.findings > 0 ? `⚠ ${audit.findings} Finding(s) Recorded` : "✓ No Findings — Clean Audit"}
          </div>
          {audit.findings === 0 && (
            <div style={{ fontSize: 12, color: "#4A5E8A" }}>
              This audit passed with no non-conformances or observations raised.
            </div>
          )}
          {audit.findings > 0 && (
            <div style={{ fontSize: 12, color: "#7A90C0" }}>
              Findings require CAPA actions. Review the NCR/CAPA tab for linked corrective actions.
            </div>
          )}
        </div>

        {/* Close button */}
        <button className="btn-secondary" onClick={onClose} style={{ padding: "11px" }}>
          Close
        </button>
      </div>
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// INITIAL AUDIT DATA
// ════════════════════════════════════════════════════════════
const INITIAL_AUDITS = [
  { id: "AUD-2024-001", type: "Internal",    scope: "SMT Process Audit",     date: "2024-01-18", auditor: "Sarah Kim",   status: "Scheduled", findings: 0, program: "Alpha-X Drive Controller", standard: "", notes: "Focus on stencil maintenance and paste inspection process." },
  { id: "AUD-2024-002", type: "Customer",    scope: "PPAP Readiness Review", date: "2024-01-22", auditor: "TechCorp QE", status: "Scheduled", findings: 0, program: "Alpha-X Drive Controller", standard: "IATF 16949", notes: "Customer will review PPAP package sections 1–10." },
  { id: "AUD-2023-012", type: "Third-Party", scope: "ISO 9001 Surveillance", date: "2023-12-10", auditor: "DNV GL",      status: "Closed",    findings: 3, program: "", standard: "ISO 9001:2015", notes: "Annual surveillance audit. 3 minor findings raised, all with CAPA plans." },
  { id: "AUD-2023-011", type: "Internal",    scope: "Calibration Lab Audit", date: "2023-11-15", auditor: "Alice Chen",  status: "Closed",    findings: 1, program: "", standard: "", notes: "One finding on calibration record format — corrected." },
];

// ════════════════════════════════════════════════════════════
// MAIN QUALITY MODULE
// ════════════════════════════════════════════════════════════
const QualityModule = () => {
  const { toast } = useApp();
  const [tab,          setTab]         = useState("ncr");
  const [showAddNCR,   setShowAddNCR]  = useState(false);
  const [showAddCert,  setShowAddCert] = useState(false);
  const [showAddAudit, setShowAddAudit]= useState(false);
  const [viewAudit,    setViewAudit]   = useState(null);   // holds the audit object to view
  const [search,       setSearch]      = useState("");
  const [certs,        setCerts]       = useState(MOCK_CERTIFICATIONS);
  const [audits,       setAudits]      = useState(INITIAL_AUDITS);

  const filteredNCRs = MOCK_NCRS.filter(n =>
    n.description.toLowerCase().includes(search.toLowerCase()) || n.id.includes(search)
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionHeader title="Quality Management & Compliance" subtitle="NCR/CAPA, certifications, audits, SPC analytics" />

      {/* ── KPIs ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        <KPICard label="Open NCRs"        value="7"     color="#FF4D6A" />
        <KPICard label="CAPA In Progress" value="4"     color="#FFB800" />
        <KPICard label="Certs Active"     value={`${certs.filter(c => c.status === "Active").length}/${certs.length}`} sub="Check expiring soon" color="#00E5A0" />
        <KPICard label="Audit Score"      value="94.2%" color="#8B5CF6" />
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 8 }}>
        {[["ncr","NCR/CAPA"],["certs","Certifications"],["spc","SPC Analytics"],["audit","Audits"]].map(([k, v]) => (
          <button key={k} onClick={() => setTab(k)}
            className={tab === k ? "btn-primary" : "btn-secondary"}
            style={{ padding: "8px 16px" }}>
            {v}
          </button>
        ))}
      </div>

      {/* ─── NCR / CAPA ─── */}
      {tab === "ncr" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <SearchBar placeholder="Search NCRs…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn-primary" onClick={() => setShowAddNCR(true)}>+ Log NCR</button>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table>
              <thead>
                <tr><th>NCR ID</th><th>Program</th><th>Description</th><th>Severity</th><th>RCA</th><th>Assignee</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredNCRs.map(n => (
                  <tr key={n.id}>
                    <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 12 }}>{n.id}</td>
                    <td style={{ fontSize: 12 }}>{n.program}</td>
                    <td style={{ color: "#C0D0F0", fontSize: 12 }}>{n.description}</td>
                    <td><StatusTag status={n.severity} /></td>
                    <td><span className="tag tag-purple">{n.rca}</span></td>
                    <td style={{ color: "#7A90C0", fontSize: 12 }}>{n.assignee}</td>
                    <td><StatusTag status={n.status} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn-secondary" style={{ padding: "3px 10px", fontSize: 11 }}>View</button>
                        <button className="btn-secondary" style={{ padding: "3px 10px", fontSize: 11 }}>CAPA</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 5-Why detail panel */}
          <div className="card" style={{ padding: 20 }}>
            <SectionHeader title="NCR-2024-0042 Detail" subtitle="Solder bridge on J3 connector" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
              <div>
                <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 10 }}>Containment Actions</div>
                {["100% visual inspection of lot","Quarantine suspect units","Customer notification sent","Sorting completed — 12 rejected"].map((a, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, fontSize: 12, color: "#C0D0F0" }}>
                    <span style={{ color: "#00E5A0" }}>✓</span>{a}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 10 }}>5-Why RCA</div>
                {[["Why 1","Solder bridge present"],["Why 2","Excess solder applied"],["Why 3","Stencil aperture worn"],["Why 4","PM interval exceeded"],["Why 5","PM tracking failure"]].map(([q, a], i) => (
                  <div key={i} style={{ marginBottom: 8 }}>
                    <span style={{ fontSize: 10, color: "#00D4FF", textTransform: "uppercase" }}>{q}: </span>
                    <span style={{ fontSize: 12, color: "#7A90C0" }}>{a}</span>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 10 }}>CAPA Status</div>
                {[
                  { action: "Replace stencil",    owner: "Mfg Eng", due: "Jan 20", done: true  },
                  { action: "Update PM schedule",  owner: "Maint",   due: "Jan 22", done: true  },
                  { action: "Operator retraining", owner: "QE",      due: "Jan 25", done: false },
                  { action: "Effectiveness check", owner: "QE",      due: "Feb 05", done: false },
                ].map((c, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 12, color: "#C0D0F0" }}>{c.action}</div>
                      <div style={{ fontSize: 10, color: "#4A5E8A" }}>{c.owner} · Due: {c.due}</div>
                    </div>
                    <StatusTag status={c.done ? "Complete" : "Pending"} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Certifications ─── */}
      {tab === "certs" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title="Certification Library"
            subtitle="ISO / IATF / AS / EN / IRIS / NADCAP / FDA compliance"
            action={
              <button className="btn-primary" onClick={() => setShowAddCert(true)}>
                + Add Certificate
              </button>
            }
          />
          <div style={{ display: "grid", gap: 12 }}>
            {certs.map(c => (
              <div key={c.id} style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "14px 16px", background: "#0A0E1A", borderRadius: 8,
                border: "1px solid #1E2D50",
              }}>
                {/* Icon */}
                <div style={{
                  width: 48, height: 48, borderRadius: 8, flexShrink: 0,
                  background: c.status === "Active" ? "rgba(0,229,160,0.1)" : "rgba(255,184,0,0.1)",
                  border: `1px solid ${c.status === "Active" ? "#00E5A0" : "#FFB800"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <span style={{ fontSize: 18, color: c.status === "Active" ? "#00E5A0" : "#FFB800" }}>✓</span>
                </div>

                {/* Name + scope */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#E8F0FF" }}>{c.standard}</div>
                  <div style={{ fontSize: 12, color: "#7A90C0" }}>{c.scope} · {c.body}</div>
                </div>

                {/* Issued */}
                <div style={{ textAlign: "center", minWidth: 80 }}>
                  <div style={{ fontSize: 11, color: "#4A5E8A" }}>Issued</div>
                  <div style={{ fontSize: 12, color: "#C0D0F0" }}>{c.issued}</div>
                </div>

                {/* Expires */}
                <div style={{ textAlign: "center", minWidth: 80 }}>
                  <div style={{ fontSize: 11, color: "#4A5E8A" }}>Expires</div>
                  <div style={{ fontSize: 12, color: c.status === "Expiring Soon" ? "#FFB800" : "#C0D0F0" }}>
                    {c.expiry}
                  </div>
                </div>

                {/* Sites */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {c.sites.map(s => (
                    <span key={s} className="tag tag-blue" style={{ fontSize: 10 }}>{s}</span>
                  ))}
                </div>

                <StatusTag status={c.status} />

                <button className="btn-secondary" style={{ padding: "5px 12px", fontSize: 11 }}>
                  Download
                </button>
              </div>
            ))}

            {certs.length === 0 && (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#4A5E8A", fontSize: 13 }}>
                No certificates yet. Click <strong>+ Add Certificate</strong> to add one.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── SPC Analytics ─── */}
      {tab === "spc" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader title="SPC & Quality Analytics" subtitle="Control charts, Cp/Cpk, yield trends" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {[
              { param: "Solder Paste Volume", cpk: 1.42, usl: 110,  lsl: 90,   mean: 100.2 },
              { param: "Component Height",    cpk: 1.78, usl: 2.05, lsl: 1.95, mean: 2.01  },
              { param: "Test Voltage",        cpk: 1.23, usl: 25.5, lsl: 22.5, mean: 24.1  },
            ].map(s => (
              <div key={s.param} style={{ background: "#0A0E1A", borderRadius: 8, padding: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF", marginBottom: 12 }}>{s.param}</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8, marginBottom: 12 }}>
                  {[["Cpk", s.cpk, s.cpk >= 1.33 ? "#00E5A0" : "#FFB800"], ["Mean", s.mean, "#00D4FF"], ["USL", s.usl, "#7A90C0"], ["LSL", s.lsl, "#7A90C0"]].map(([k, v, c]) => (
                    <div key={k} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase" }}>{k}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: c, fontFamily: "Rajdhani" }}>{v}</div>
                    </div>
                  ))}
                </div>
                <MiniChart data={[98,100,102,99,101,100,100,103,99,100,101,100]} color="#00D4FF" height={50} />
                <div style={{ fontSize: 10, color: "#4A5E8A", textAlign: "center", marginTop: 4 }}>Control Chart (last 12 samples)</div>
              </div>
            ))}
          </div>

          {/* Pareto */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF", marginBottom: 12 }}>Defect Pareto (Monthly)</div>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-end", height: 100 }}>
              {[
                { name: "Solder Bridge", pct: 38 }, { name: "Misalignment", pct: 24 },
                { name: "Missing Comp",  pct: 19 }, { name: "Func Fail",    pct: 13 },
                { name: "Other",         pct: 7  },
              ].map(d => (
                <div key={d.name} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{
                    height: `${d.pct * 2}px`, background: "linear-gradient(180deg, #FF4D6A, #CC1A3A)",
                    borderRadius: "3px 3px 0 0", marginBottom: 8,
                    display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 4,
                  }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: "#fff" }}>{d.pct}%</span>
                  </div>
                  <div style={{ fontSize: 9, color: "#4A5E8A" }}>{d.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── Audits ─── */}
      {tab === "audit" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title={`Audit Management (${audits.length})`}
            action={
              <button className="btn-primary" onClick={() => setShowAddAudit(true)}>
                + Schedule Audit
              </button>
            }
          />
          <div style={{ display: "grid", gap: 12 }}>
            {audits.map(a => (
              <div key={a.id} style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "14px 16px", background: "#0A0E1A", borderRadius: 8,
                border: "1px solid #1E2D50",
                transition: "border-color 0.15s",
              }}>
                {/* Type badge */}
                <span className={`tag tag-${a.type === "Internal" ? "blue" : a.type === "Customer" ? "purple" : "orange"}`}
                  style={{ flexShrink: 0 }}>
                  {a.type}
                </span>

                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF" }}>{a.scope}</div>
                  <div style={{ fontSize: 11, color: "#7A90C0" }}>
                    {a.auditor} · {a.date}
                    {a.program ? <span style={{ color: "#4A5E8A" }}> · {a.program}</span> : ""}
                  </div>
                </div>

                {/* Findings */}
                <div style={{ textAlign: "center", minWidth: 60 }}>
                  <div style={{ fontSize: 11, color: "#4A5E8A" }}>Findings</div>
                  <div style={{
                    fontSize: 20, fontWeight: 700,
                    color: a.findings > 0 ? "#FFB800" : "#00E5A0",
                    fontFamily: "Rajdhani",
                  }}>
                    {a.findings}
                  </div>
                </div>

                <StatusTag status={a.status} />

                {/* ✅ VIEW button — now opens the detail modal */}
                <button
                  className="btn-secondary"
                  style={{ padding: "5px 16px", fontSize: 11 }}
                  onClick={() => setViewAudit(a)}
                >
                  View
                </button>
              </div>
            ))}

            {audits.length === 0 && (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#4A5E8A", fontSize: 13 }}>
                No audits yet. Click <strong>+ Schedule Audit</strong> to add one.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════ MODALS ════ */}

      {/* Log NCR */}
      {showAddNCR && (
        <Modal title="Log New NCR" onClose={() => setShowAddNCR(false)}>
          <div style={{ display: "grid", gap: 14 }}>
            <Field label="Program">
              <select><option>Alpha-X Drive Controller</option><option>BMS Module v3</option><option>Motor Controller MC5</option></select>
            </Field>
            <Field label="Description">
              <textarea rows={3} placeholder="Describe the non-conformance…" />
            </Field>
            <Field label="Severity">
              <select><option>Minor</option><option>Major</option><option>Critical</option></select>
            </Field>
            <Field label="RCA Method">
              <select><option>5-Why</option><option>Fishbone</option><option>8D</option></select>
            </Field>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button className="btn-primary"   onClick={() => setShowAddNCR(false)} style={{ flex: 1 }}>Submit NCR</button>
              <button className="btn-secondary" onClick={() => setShowAddNCR(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Certificate modal */}
      {showAddCert && (
        <AddCertModal
          onClose={() => setShowAddCert(false)}
          onAdd={(newCert) => { setCerts(prev => [...prev, newCert]); toast.success(`Certificate "${newCert.standard}" added`); }}
        />
      )}

      {/* Schedule Audit modal */}
      {showAddAudit && (
        <ScheduleAuditModal
          onClose={() => setShowAddAudit(false)}
          onAdd={(newAudit) => { setAudits(prev => [newAudit, ...prev]); toast.success(`Audit "${newAudit.scope}" scheduled`); }}
        />
      )}

      {/* View Audit detail modal */}
      {viewAudit && (
        <ViewAuditModal
          audit={viewAudit}
          onClose={() => setViewAudit(null)}
        />
      )}
    </div>
  );
};

export default QualityModule;

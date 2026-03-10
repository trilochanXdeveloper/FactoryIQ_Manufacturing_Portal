// =============================================================
// src/pages/modules/ProductionModule.jsx
// Real-time production visibility — lines, WOs, capacity, AOI
// FIXED: + New WO button now opens a fully working modal form.
//        New WO is added to the live table on submit.
// =============================================================

import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { KPICard, SectionHeader, ProgressBar, Modal } from "../../components/ui/UIComponents";
import StatusTag from "../../components/ui/StatusTag";
import { MOCK_WORK_ORDERS, MOCK_PROGRAMS } from "../../data/mockData";

const LINE_DATA = [
  { line: "Line-1", status: "Running",    wip: 124, output: 320, plan: 350, yield: 98.1, shift: "Day",   operator: "Team Alpha" },
  { line: "Line-2", status: "Running",    wip: 89,  output: 290, plan: 300, yield: 99.2, shift: "Day",   operator: "Team Beta"  },
  { line: "Line-3", status: "Changeover", wip: 0,   output: 180, plan: 400, yield: 97.8, shift: "Day",   operator: "Team Gamma" },
  { line: "Line-4", status: "Running",    wip: 210, output: 410, plan: 400, yield: 96.5, shift: "Night", operator: "Team Delta" },
];

// ── Helper: labelled form field ──────────────────────────────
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

// ── New WO Modal ─────────────────────────────────────────────
const NewWOModal = ({ onClose, onAdd }) => {
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    program:   "",
    line:      "Line-1",
    station:   "SMT",
    qty:       "",
    shift:     "Day",
    cycleTime: "",
    priority:  "Normal",
    notes:     "",
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.program)              e.program   = "Program is required";
    if (!form.qty || form.qty <= 0) e.qty       = "Qty must be greater than 0";
    if (!form.cycleTime)            e.cycleTime = "Cycle time is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    // Build new WO object matching the table shape
    const newWO = {
      id:        `WO-${today.replace(/-/g, "")}-${String(Math.floor(Math.random() * 900) + 100)}`,
      program:   form.program,
      line:      form.line,
      station:   form.station,
      status:    "Queued",
      qty:       Number(form.qty),
      completed: 0,
      yield:     null,
      cycleTime: form.cycleTime.includes("min") ? form.cycleTime : `${form.cycleTime}min`,
      shift:     form.shift,
      priority:  form.priority,
      notes:     form.notes,
    };

    setSuccess(true);
    setTimeout(() => {
      onAdd(newWO);
      onClose();
    }, 1200);
  };

  return (
    <Modal title="Create New Work Order" onClose={onClose}>
      {success ? (
        /* ── Success screen ── */
        <div style={{ textAlign: "center", padding: "24px 0" }}>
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
            Work Order Created!
          </div>
          <div style={{ fontSize: 12, color: "#7A90C0" }}>Adding to the work orders table…</div>
        </div>
      ) : (
        /* ── Form ── */
        <div style={{ display: "grid", gap: 16 }}>

          {/* Row 1 — Program */}
          <Field label="Program *">
            <select value={form.program} onChange={e => set("program", e.target.value)}
              style={{ borderColor: errors.program ? "#FF4D6A" : undefined }}>
              <option value="">— Select program —</option>
              {MOCK_PROGRAMS.map(p => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </select>
            {errors.program && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.program}</div>}
          </Field>

          {/* Row 2 — Line + Station side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Production Line">
              <select value={form.line} onChange={e => set("line", e.target.value)}>
                {["Line-1","Line-2","Line-3","Line-4"].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </Field>
            <Field label="Station">
              <select value={form.station} onChange={e => set("station", e.target.value)}>
                {["SMT","AOI","THT","Assembly","Final Test","Burn-in","Packaging"].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Row 3 — Qty + Cycle Time side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Planned Quantity *">
              <input
                type="number"
                placeholder="e.g. 500"
                min="1"
                value={form.qty}
                onChange={e => set("qty", e.target.value)}
                style={{ borderColor: errors.qty ? "#FF4D6A" : undefined }}
              />
              {errors.qty && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.qty}</div>}
            </Field>
            <Field label="Cycle Time *">
              <input
                type="text"
                placeholder="e.g. 4.2min"
                value={form.cycleTime}
                onChange={e => set("cycleTime", e.target.value)}
                style={{ borderColor: errors.cycleTime ? "#FF4D6A" : undefined }}
              />
              {errors.cycleTime && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{errors.cycleTime}</div>}
            </Field>
          </div>

          {/* Row 4 — Shift + Priority side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Shift">
              <select value={form.shift} onChange={e => set("shift", e.target.value)}>
                <option>Day</option>
                <option>Night</option>
                <option>Weekend</option>
              </select>
            </Field>
            <Field label="Priority">
              <select value={form.priority} onChange={e => set("priority", e.target.value)}>
                <option>Normal</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </Field>
          </div>

          {/* Row 5 — Notes */}
          <Field label="Notes (optional)">
            <textarea
              rows={2}
              placeholder="Any special instructions or comments…"
              value={form.notes}
              onChange={e => set("notes", e.target.value)}
              style={{ resize: "vertical" }}
            />
          </Field>

          {/* Info strip */}
          <div style={{
            background: "rgba(0,212,255,0.06)",
            border: "1px solid rgba(0,212,255,0.15)",
            borderRadius: 6,
            padding: "10px 14px",
            fontSize: 12,
            color: "#7A90C0",
          }}>
            📋 New WO will be created with status <strong style={{ color: "#00D4FF" }}>Queued</strong> and 0 units completed.
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn-primary"   onClick={handleSubmit} style={{ flex: 1, padding: "11px" }}>
              ✚ Create Work Order
            </button>
            <button className="btn-secondary" onClick={onClose}      style={{ padding: "11px 20px" }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};


// ── Main Module ──────────────────────────────────────────────
const ProductionModule = () => {
  const [view,       setView]       = useState("dashboard");
  const [showNewWO,  setShowNewWO]  = useState(false);
  const [workOrders, setWorkOrders] = useState(MOCK_WORK_ORDERS);

  // Called when NewWOModal submits a valid WO
  const { toast } = useApp();
  const handleAddWO = (newWO) => {
    setWorkOrders(prev => [newWO, ...prev]);
    toast.success(`Work Order ${newWO.id} created`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Header + tab switcher ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <SectionHeader title="Production Visibility" subtitle="Real-time multi-site production monitoring" />
        <div style={{ display: "flex", gap: 8 }}>
          {["dashboard", "workorders", "capacity"].map(v => (
            <button key={v} onClick={() => setView(v)}
              className={view === v ? "btn-primary" : "btn-secondary"}
              style={{ padding: "8px 16px", textTransform: "capitalize" }}>
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* ── KPIs ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        <KPICard label="Lines Active"   value="3/4"                           color="#00D4FF" />
        <KPICard label="Total WIP"      value="423"                           color="#8B5CF6" />
        <KPICard label="Shift Output"   value="1,200" sub="Target: 1,450"    color="#00E5A0" />
        <KPICard label="Overall Yield"  value="97.9%"                         color="#FFB800" />
      </div>

      {/* ─── Dashboard view ─── */}
      {view === "dashboard" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
            {LINE_DATA.map(l => (
              <div key={l.line} className="card"
                style={{ padding: 20, borderColor: l.status === "Changeover" ? "#FFB800" : "#1E2D50" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontFamily: "Rajdhani", fontSize: 18, fontWeight: 700, color: "#E8F0FF" }}>{l.line}</div>
                    <div style={{ fontSize: 11, color: "#7A90C0" }}>{l.shift} Shift · {l.operator}</div>
                  </div>
                  <StatusTag status={l.status} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginBottom: 14 }}>
                  {[["WIP", l.wip], ["Output", l.output], ["Plan", l.plan], ["Yield", `${l.yield}%`]].map(([k, v]) => (
                    <div key={k} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase" }}>{k}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: "#00D4FF", fontFamily: "Rajdhani" }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#4A5E8A", marginBottom: 6 }}>
                    <span>Output vs Plan</span>
                    <span>{Math.round(l.output / l.plan * 100)}%</span>
                  </div>
                  <ProgressBar value={l.output / l.plan * 100} color={l.output >= l.plan ? "#00E5A0" : "#FFB800"} />
                </div>
              </div>
            ))}
          </div>

          {/* AOI quality in-line */}
          <div className="card" style={{ padding: 20 }}>
            <SectionHeader title="Quality In-Line (AOI / X-Ray)" subtitle="Top defects by station" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
              {[
                { station: "SMT-1",      defects: 12, top: "Solder Bridge", rate: "0.4%" },
                { station: "AOI-1",      defects: 5,  top: "Misalignment",  rate: "0.2%" },
                { station: "THT-1",      defects: 3,  top: "Missing Comp",  rate: "0.1%" },
                { station: "Final Test", defects: 8,  top: "Func Fail",     rate: "0.3%" },
              ].map(s => (
                <div key={s.station} style={{ background: "#0A0E1A", borderRadius: 8, padding: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF", marginBottom: 8 }}>{s.station}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: "#FF4D6A", fontFamily: "Rajdhani" }}>{s.defects}</div>
                  <div style={{ fontSize: 11, color: "#7A90C0", marginTop: 4 }}>Top: {s.top}</div>
                  <div style={{ fontSize: 11, color: "#FFB800", marginTop: 2 }}>Rate: {s.rate}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ─── Work Orders view ─── */}
      {view === "workorders" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title={`Work Orders (${workOrders.length})`}
            action={
              <button className="btn-primary" onClick={() => setShowNewWO(true)}>
                + New WO
              </button>
            }
          />

          {workOrders.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#4A5E8A", fontSize: 13 }}>
              No work orders yet. Click <strong>+ New WO</strong> to create one.
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>WO ID</th>
                  <th>Program</th>
                  <th>Line</th>
                  <th>Station</th>
                  <th>Qty</th>
                  <th>Completed</th>
                  <th>Yield</th>
                  <th>Cycle Time</th>
                  <th>Shift</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {workOrders.map(wo => (
                  <tr key={wo.id}>
                    <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 12 }}>{wo.id}</td>
                    <td style={{ fontSize: 12 }}>{wo.program}</td>
                    <td><span className="tag tag-blue">{wo.line}</span></td>
                    <td style={{ color: "#7A90C0" }}>{wo.station}</td>
                    <td style={{ fontWeight: 600 }}>{wo.qty}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span>{wo.completed}</span>
                        <div style={{ width: 60 }}>
                          <ProgressBar value={wo.qty > 0 ? wo.completed / wo.qty * 100 : 0} />
                        </div>
                      </div>
                    </td>
                    <td style={{ color: wo.yield >= 99 ? "#00E5A0" : wo.yield >= 97 ? "#FFB800" : "#FF4D6A" }}>
                      {wo.yield ? `${wo.yield}%` : "—"}
                    </td>
                    <td style={{ fontFamily: "Share Tech Mono", fontSize: 12, color: "#7A90C0" }}>{wo.cycleTime}</td>
                    <td style={{ color: "#7A90C0", fontSize: 12 }}>{wo.shift}</td>
                    <td><StatusTag status={wo.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ─── Capacity view ─── */}
      {view === "capacity" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader title="Site / Line Capacity" subtitle="Changeovers, constraints, transfer status" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {["Plant A", "Plant B", "Plant C"].map(plant => (
              <div key={plant} style={{ background: "#0A0E1A", borderRadius: 8, padding: 16 }}>
                <div style={{ fontFamily: "Rajdhani", fontSize: 16, fontWeight: 700, color: "#E8F0FF", marginBottom: 12 }}>
                  {plant}
                </div>
                {["Line-1", "Line-2"].map(line => {
                  const pct = Math.floor(Math.random() * 30 + 65);
                  return (
                    <div key={line} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                        <span style={{ color: "#7A90C0" }}>{line}</span>
                        <span style={{ color: "#00D4FF" }}>{pct}%</span>
                      </div>
                      <ProgressBar value={pct} />
                    </div>
                  );
                })}
                <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 8 }}>
                  2 changeovers scheduled this week
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── New WO Modal ── */}
      {showNewWO && (
        <NewWOModal
          onClose={() => setShowNewWO(false)}
          onAdd={handleAddWO}
        />
      )}

    </div>
  );
};

export default ProductionModule;

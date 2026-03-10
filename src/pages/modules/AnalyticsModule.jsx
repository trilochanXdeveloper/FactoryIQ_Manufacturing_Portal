// =============================================================
// src/pages/modules/AnalyticsModule.jsx
// Analytics — Executive dashboard, customer view, predictive, reports
// FIXED:
//   • Generate Report → reads builder state, shows live in-panel
//     preview with matching KPIs, charts and table data;
//     "Download" simulates export; "Save Report" adds to Saved list
// =============================================================

import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { KPICard, SectionHeader, ProgressBar, Modal } from "../../components/ui/UIComponents";
import StatusTag from "../../components/ui/StatusTag";
import Icon from "../../components/ui/Icon";
import { MOCK_PROGRAMS, MOCK_NCRS, MOCK_PURCHASE_ORDERS } from "../../data/mockData";

const TRENDS = {
  labels: ["Aug","Sep","Oct","Nov","Dec","Jan"],
  otd:    [91, 93, 92, 94, 95, 94],
  yield:  [97.1, 97.5, 98.0, 97.8, 98.2, 98.4],
  output: [42000, 45000, 43500, 47000, 46500, 48200],
};

const INSIGHTS = [
  { type:"Delivery Risk",    program:"BMS Module v3",       detail:"Proto build delayed 3 days — risk to PPAP milestone",             risk:"High",   action:"Escalate to program manager"       },
  { type:"Quality Risk",     program:"Power Inverter Gen2",  detail:"Solder paste Cpk trending below 1.33 — defect risk increasing",   risk:"Medium", action:"Review stencil and paste settings" },
  { type:"Supply Alert",     program:"Motor Controller MC5", detail:"STM32F4 MCU lead time extended to 24 weeks by supplier",          risk:"High",   action:"Expedite or identify alternative"  },
  { type:"Capacity Warning", program:"All Programs",         detail:"Line-3 capacity projected to hit 95% in March",                   risk:"Low",    action:"Plan changeover schedule"          },
];

const riskColor = r => r === "High" ? "#FF4D6A" : r === "Medium" ? "#FFB800" : "#00D4FF";
const riskTag   = r => r === "High" ? "red"     : r === "Medium" ? "yellow"  : "blue";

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

// ════════════════════════════════════════════════════════════
// REPORT PREVIEW PANEL
// ════════════════════════════════════════════════════════════
const ReportPreview = ({ config, onSave, onClose }) => {
  const [saved,    setSaved]    = useState(false);
  const [downloading, setDl]   = useState(false);
  const [downloaded,  setDone] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const { reportType, dateRange, programFilter, exportFormat } = config;

  // ── Derive data for this report type ─────────────────────
  const programRows = (programFilter === "All Programs" ? MOCK_PROGRAMS : MOCK_PROGRAMS.filter(p => p.name === programFilter));

  const handleDownload = () => {
    setDl(true);
    setTimeout(() => { setDl(false); setDone(true); }, 1600);
  };

  const handleSave = () => {
    setSaved(true);
    onSave({
      name:     `${reportType} — ${programFilter}`,
      type:     exportFormat,
      schedule: "Manual",
      last:     today,
    });
  };

  // ── Report section: Programme Status Summary ──────────────
  const ProgramStatusReport = () => (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Programs",      value: programRows.length,                                          color: "#00D4FF" },
          { label: "On Track",      value: programRows.filter(p => p.status === "Green").length,        color: "#00E5A0" },
          { label: "At Risk",       value: programRows.filter(p => p.status === "Yellow").length,       color: "#FFB800" },
          { label: "Avg Progress",  value: `${Math.round(programRows.reduce((s, p) => s + p.progress, 0) / Math.max(programRows.length, 1))}%`, color: "#8B5CF6" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: "#0A0E1A", borderRadius: 8, padding: "14px", textAlign: "center", border: "1px solid #1E2D50" }}>
            <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color, fontFamily: "Rajdhani" }}>{value}</div>
          </div>
        ))}
      </div>
      <table>
        <thead><tr><th>Program</th><th>Customer</th><th>Phase</th><th>Progress</th><th>Due Date</th><th>Status</th></tr></thead>
        <tbody>
          {programRows.map(p => (
            <tr key={p.id}>
              <td style={{ fontWeight: 600, color: "#E8F0FF" }}>{p.name}</td>
              <td style={{ color: "#7A90C0", fontSize: 12 }}>{p.customer}</td>
              <td><span className="tag tag-purple" style={{ fontSize: 10 }}>{p.phase}</span></td>
              <td>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 60 }}><ProgressBar value={p.progress} color={p.status === "Green" ? "#00E5A0" : p.status === "Yellow" ? "#FFB800" : "#FF4D6A"} /></div>
                  <span style={{ fontSize: 12, color: "#00D4FF" }}>{p.progress}%</span>
                </div>
              </td>
              <td style={{ color: "#7A90C0", fontSize: 12 }}>{p.dueDate}</td>
              <td><StatusTag status={p.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );

  // ── Report section: Quality Metrics ──────────────────────
  const QualityReport = () => (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Open NCRs",    value: MOCK_NCRS.length,                                               color: "#FF4D6A" },
          { label: "Critical",     value: MOCK_NCRS.filter(n => n.severity === "Critical").length,        color: "#FFB800" },
          { label: "In Progress",  value: MOCK_NCRS.filter(n => n.status === "Open").length,              color: "#00D4FF" },
          { label: "Closed",       value: MOCK_NCRS.filter(n => n.status === "Closed").length,            color: "#00E5A0" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: "#0A0E1A", borderRadius: 8, padding: "14px", textAlign: "center", border: "1px solid #1E2D50" }}>
            <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color, fontFamily: "Rajdhani" }}>{value}</div>
          </div>
        ))}
      </div>
      <table>
        <thead><tr><th>NCR ID</th><th>Program</th><th>Description</th><th>Severity</th><th>RCA</th><th>Assignee</th><th>Status</th></tr></thead>
        <tbody>
          {MOCK_NCRS.map(n => (
            <tr key={n.id}>
              <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 12 }}>{n.id}</td>
              <td style={{ fontSize: 12 }}>{n.program}</td>
              <td style={{ color: "#C0D0F0", fontSize: 12 }}>{n.description}</td>
              <td><StatusTag status={n.severity} /></td>
              <td><span className="tag tag-purple" style={{ fontSize: 10 }}>{n.rca}</span></td>
              <td style={{ color: "#7A90C0", fontSize: 12 }}>{n.assignee}</td>
              <td><StatusTag status={n.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );

  // ── Report section: OTD ───────────────────────────────────
  const OTDReport = () => (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Current OTD",  value: "94.2%", color: "#00E5A0" },
          { label: "Target",       value: "95.0%", color: "#00D4FF" },
          { label: "Δ vs Target",  value: "−0.8%", color: "#FFB800" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: "#0A0E1A", borderRadius: 8, padding: "14px", textAlign: "center", border: "1px solid #1E2D50" }}>
            <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color, fontFamily: "Rajdhani" }}>{value}</div>
          </div>
        ))}
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", marginBottom: 12 }}>OTD Trend ({dateRange})</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 80 }}>
          {TRENDS.labels.map((l, i) => (
            <div key={l} style={{ flex: 1, textAlign: "center" }}>
              <div style={{
                height: `${(TRENDS.otd[i] - 88) * 10}px`,
                background: `linear-gradient(180deg, #00E5A0, #007A50)`,
                borderRadius: "3px 3px 0 0", marginBottom: 4, minHeight: 4,
              }} />
              <div style={{ fontSize: 9, color: "#7A90C0" }}>{TRENDS.otd[i]}%</div>
              <div style={{ fontSize: 9, color: "#4A5E8A" }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  // ── Report section: Inventory ─────────────────────────────
  const InventoryReport = () => (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Open POs",     value: MOCK_PURCHASE_ORDERS.length,                                          color: "#00D4FF" },
          { label: "In Transit",   value: MOCK_PURCHASE_ORDERS.filter(p => p.status === "In Transit").length,   color: "#FFB800" },
          { label: "Delivered",    value: MOCK_PURCHASE_ORDERS.filter(p => p.status === "Delivered").length,    color: "#00E5A0" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: "#0A0E1A", borderRadius: 8, padding: "14px", textAlign: "center", border: "1px solid #1E2D50" }}>
            <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color, fontFamily: "Rajdhani" }}>{value}</div>
          </div>
        ))}
      </div>
      <table>
        <thead><tr><th>PO #</th><th>Supplier</th><th>Item</th><th>Qty</th><th>Amount</th><th>ETA</th><th>Status</th></tr></thead>
        <tbody>
          {MOCK_PURCHASE_ORDERS.map(po => (
            <tr key={po.id}>
              <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 12 }}>{po.id}</td>
              <td style={{ fontSize: 12 }}>{po.supplier}</td>
              <td style={{ color: "#C0D0F0", fontSize: 12 }}>{po.item}</td>
              <td style={{ fontWeight: 600 }}>{po.qty.toLocaleString()}</td>
              <td style={{ color: "#00E5A0", fontFamily: "Share Tech Mono", fontSize: 12 }}>{po.amount}</td>
              <td style={{ color: "#7A90C0", fontSize: 12 }}>{po.eta}</td>
              <td><StatusTag status={po.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );

  // ── Report section: NCR Summary ───────────────────────────
  const NCRReport = () => <QualityReport />;

  const reportBody = {
    "Program Status Summary": <ProgramStatusReport />,
    "Quality Metrics":        <QualityReport />,
    "OTD Report":             <OTDReport />,
    "Inventory Status":       <InventoryReport />,
    "NCR Summary":            <NCRReport />,
  }[reportType] || <ProgramStatusReport />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Report header */}
      <div style={{
        background: "linear-gradient(135deg, rgba(0,212,255,0.08), rgba(139,92,246,0.06))",
        border: "1px solid rgba(0,212,255,0.2)",
        borderRadius: 10, padding: "20px 24px",
        display: "flex", justifyContent: "space-between", alignItems: "flex-start",
      }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani", marginBottom: 4 }}>
            {reportType}
          </div>
          <div style={{ fontSize: 12, color: "#7A90C0" }}>
            {programFilter} · {dateRange} · Generated {today}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {/* Download button */}
          <button
            className="btn-secondary"
            onClick={handleDownload}
            style={{ padding: "8px 18px", fontSize: 12 }}>
            {downloading ? "⏳ Preparing…" : downloaded ? "✓ Downloaded" : `↓ Download ${exportFormat}`}
          </button>

          {/* Save to list */}
          <button
            className={saved ? "btn-secondary" : "btn-primary"}
            onClick={handleSave}
            disabled={saved}
            style={{ padding: "8px 18px", fontSize: 12, opacity: saved ? 0.6 : 1 }}>
            {saved ? "✓ Saved" : "☆ Save Report"}
          </button>

          {/* Close preview */}
          <button
            className="btn-secondary"
            onClick={onClose}
            style={{ padding: "8px 14px", fontSize: 12 }}>
            ✕
          </button>
        </div>
      </div>

      {/* Report body */}
      <div className="card" style={{ padding: 20 }}>
        {reportBody}
      </div>

      {/* Footer */}
      <div style={{
        fontSize: 11, color: "#4A5E8A", textAlign: "center",
        borderTop: "1px solid #1E2D50", paddingTop: 12,
      }}>
        Nexgile FactoryIQ Portal · Auto-generated report · {today} · All data is from live portal state
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// MAIN MODULE
// ════════════════════════════════════════════════════════════
const AnalyticsModule = () => {
  const { toast } = useApp();
  const [tab, setTab] = useState("executive");

  // Report builder state
  const [reportType,     setReportType]     = useState("Program Status Summary");
  const [dateRange,      setDateRange]      = useState("Last 30 days");
  const [programFilter,  setProgramFilter]  = useState("All Programs");
  const [exportFormat,   setExportFormat]   = useState("PDF");
  const [generating,     setGenerating]     = useState(false);
  const [reportReady,    setReportReady]    = useState(false);

  // Saved reports list (live — Save Report appends here)
  const [savedReports, setSavedReports] = useState([
    { name: "Weekly OTD Report",         type: "PDF",   schedule: "Every Monday", last: "Jan 15" },
    { name: "Monthly Quality Summary",    type: "Excel", schedule: "1st of month", last: "Jan 01" },
    { name: "Program Status Dashboard",   type: "PDF",   schedule: "Manual",       last: "Jan 14" },
    { name: "Inventory Alert Report",     type: "CSV",   schedule: "Daily",        last: "Today"  },
  ]);

  const handleGenerate = () => {
    setGenerating(true);
    setReportReady(false);
    setTimeout(() => {
      setGenerating(false);
      setReportReady(true);
    }, 1000);
  };

  const handleSaveReport = (report) => {
    toast.success(`Report saved to list`);
    setSavedReports(prev => [report, ...prev]);
  };

  const reportConfig = { reportType, dateRange, programFilter, exportFormat };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionHeader
        title="Analytics, Reporting & Customer Experience"
        subtitle="Dashboards, predictive insights, self-serve reporting"
      />

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 8 }}>
        {[["executive","Executive"],["customer","Customer View"],["predictive","Predictive Insights"],["reports","Self-Serve Reports"]].map(([k, v]) => (
          <button key={k} onClick={() => setTab(k)}
            className={tab === k ? "btn-primary" : "btn-secondary"}
            style={{ padding: "8px 14px", fontSize: 12 }}>
            {v}
          </button>
        ))}
      </div>

      {/* ─── Executive ─── */}
      {tab === "executive" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
            <KPICard label="Portfolio Health"     value="83%"   color="#00D4FF" />
            <KPICard label="OTD"                  value="94.2%" color="#00E5A0" />
            <KPICard label="Quality Trend"        value="↑1.3%" color="#00E5A0" />
            <KPICard label="Capacity Utilization" value="78%"   color="#FFB800" />
            <KPICard label="Service KPIs"         value="4.6/5" color="#8B5CF6" />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "Rajdhani", color: "#E8F0FF", marginBottom: 16 }}>
                Output Trend (6 Months)
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
                {TRENDS.labels.map((l, i) => (
                  <div key={l} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <div style={{
                      height: `${(TRENDS.output[i] / 50000) * 100}px`,
                      background: "linear-gradient(180deg, #00D4FF, #0066AA)",
                      borderRadius: "3px 3px 0 0", width: "100%", minHeight: 10,
                    }} />
                    <div style={{ fontSize: 9, color: "#4A5E8A" }}>{l}</div>
                    <div style={{ fontSize: 9, color: "#7A90C0" }}>{(TRENDS.output[i] / 1000).toFixed(1)}k</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "Rajdhani", color: "#E8F0FF", marginBottom: 16 }}>
                OTD vs Yield
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {TRENDS.labels.map((l, i) => (
                  <div key={l}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#7A90C0", marginBottom: 4 }}>
                      <span>{l}</span>
                      <span>OTD: {TRENDS.otd[i]}% | Yield: {TRENDS.yield[i]}%</span>
                    </div>
                    <ProgressBar value={TRENDS.otd[i]} color="#00D4FF" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Customer View ─── */}
      {tab === "customer" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
          {MOCK_PROGRAMS.slice(0, 4).map(p => {
            const dotColor = p.status === "Green" ? "#00E5A0" : p.status === "Yellow" ? "#FFB800" : "#FF4D6A";
            return (
              <div key={p.id} className="card" style={{ padding: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#E8F0FF" }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: "#7A90C0" }}>{p.customer}</div>
                  </div>
                  <StatusTag status={p.status} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 12 }}>
                  {[["Progress", `${p.progress}%`, "#00D4FF"], ["Phase", p.phase, "#8B5CF6"], ["Due", p.dueDate, "#7A90C0"]].map(([k, v, c]) => (
                    <div key={k} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 9, color: "#4A5E8A", textTransform: "uppercase" }}>{k}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: c, fontFamily: "Rajdhani" }}>{v}</div>
                    </div>
                  ))}
                </div>
                <ProgressBar value={p.progress} color={dotColor} />
              </div>
            );
          })}
        </div>
      )}

      {/* ─── Predictive ─── */}
      {tab === "predictive" && (
        <div style={{ display: "grid", gap: 16 }}>
          {INSIGHTS.map((ins, i) => (
            <div key={i} className="card" style={{
              padding: 18,
              borderColor: ins.risk === "High" ? "rgba(255,77,106,0.3)" : ins.risk === "Medium" ? "rgba(255,184,0,0.2)" : "#1E2D50",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 8, flexShrink: 0,
                  background: `${riskColor(ins.risk)}1A`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icon name="warning" size={20} color={riskColor(ins.risk)} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF" }}>{ins.type}</span>
                    <span className={`tag tag-${riskTag(ins.risk)}`}>{ins.risk}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#C0D0F0", marginBottom: 4 }}>{ins.detail}</div>
                  <div style={{ fontSize: 11, color: "#4A5E8A" }}>Program: {ins.program}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "#4A5E8A", marginBottom: 8 }}>Recommended Action</div>
                  <div style={{ fontSize: 12, color: "#00D4FF", maxWidth: 180, textAlign: "right" }}>{ins.action}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Self-Serve Reports ─── */}
      {tab === "reports" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <SectionHeader title="Self-Serve Reporting" subtitle="Filters, saved views, scheduled exports" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 20 }}>

              {/* ── Report Builder ── */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", marginBottom: 12, fontFamily: "Rajdhani" }}>
                  Report Builder
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <Field label="Report Type">
                    <select value={reportType} onChange={e => { setReportType(e.target.value); setReportReady(false); }}>
                      {["Program Status Summary","Quality Metrics","OTD Report","Inventory Status","NCR Summary"].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Date Range">
                    <select value={dateRange} onChange={e => { setDateRange(e.target.value); setReportReady(false); }}>
                      {["Last 7 days","Last 30 days","Last Quarter","YTD","Custom"].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Program Filter">
                    <select value={programFilter} onChange={e => { setProgramFilter(e.target.value); setReportReady(false); }}>
                      <option value="All Programs">All Programs</option>
                      {MOCK_PROGRAMS.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                  </Field>

                  <Field label="Export Format">
                    <select value={exportFormat} onChange={e => setExportFormat(e.target.value)}>
                      {["PDF","Excel","CSV"].map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </Field>

                  {/* ✅ GENERATE REPORT — shows live preview below */}
                  <button
                    className="btn-primary"
                    onClick={handleGenerate}
                    style={{ padding: "11px", marginTop: 4, position: "relative" }}>
                    {generating
                      ? "⏳ Generating…"
                      : reportReady
                      ? "↻ Regenerate"
                      : "▶ Generate Report"}
                  </button>

                  <button className="btn-secondary" style={{ padding: "9px" }}>
                    🕐 Schedule Export
                  </button>
                </div>

                {/* Config summary pill */}
                {reportReady && (
                  <div style={{
                    marginTop: 14, background: "rgba(0,229,160,0.08)",
                    border: "1px solid rgba(0,229,160,0.2)",
                    borderRadius: 8, padding: "10px 14px",
                    fontSize: 12, color: "#00E5A0",
                  }}>
                    ✓ Report ready — scroll down to view
                  </div>
                )}
              </div>

              {/* ── Saved Reports ── */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", marginBottom: 12, fontFamily: "Rajdhani" }}>
                  Saved Reports ({savedReports.length})
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {savedReports.map((r, i) => (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", gap: 14,
                      padding: "12px 14px", background: "#0A0E1A", borderRadius: 8,
                      border: "1px solid #1E2D50",
                    }}>
                      <Icon name="docs" size={16} color="#00D4FF" />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: "#E8F0FF" }}>{r.name}</div>
                        <div style={{ fontSize: 11, color: "#4A5E8A" }}>{r.schedule} · Last: {r.last}</div>
                      </div>
                      <span className="tag tag-blue" style={{ fontSize: 10 }}>{r.type}</span>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn-secondary" style={{ padding: "3px 10px", fontSize: 11 }}>Run</button>
                        <button className="btn-secondary" style={{ padding: "3px 10px", fontSize: 11 }}>↓</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Live Report Preview (appears after Generate) ── */}
          {reportReady && (
            <ReportPreview
              config={reportConfig}
              onSave={handleSaveReport}
              onClose={() => setReportReady(false)}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default AnalyticsModule;

// =============================================================
// src/pages/modules/ProgramsModule.jsx
// Program & Project Tracking — R&D → NPI → Production lifecycle
// =============================================================

import { useState } from "react";
import { KPICard, SectionHeader, SearchBar, ProgressBar, Modal } from "../../components/ui/UIComponents";
import StatusTag from "../../components/ui/StatusTag";
import { MOCK_PROGRAMS } from "../../data/mockData";

const ProgramsModule = () => {
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState("All");
  const [selected, setSelected] = useState(null);
  const [showAdd,  setShowAdd]  = useState(false);

  const filtered = MOCK_PROGRAMS.filter(p =>
    (filter === "All" || p.status === filter) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) ||
     p.customer.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      <SectionHeader
        title="Program & Project Tracking"
        subtitle="R&D → NPI → Production lifecycle management"
        action={<button className="btn-primary" onClick={() => setShowAdd(true)}>+ New Program</button>}
      />

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        <KPICard label="Total Programs"     value="12" color="#00D4FF" />
        <KPICard label="On Track (Green)"   value="7"  color="#00E5A0" />
        <KPICard label="At Risk (Yellow)"   value="3"  color="#FFB800" />
        <KPICard label="Critical (Red)"     value="2"  color="#FF4D6A" />
      </div>

      {/* Search + filter */}
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <SearchBar placeholder="Search programs..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["All", "Green", "Yellow", "Red"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={filter === f ? "btn-primary" : "btn-secondary"}
              style={{ padding: "9px 16px" }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Program list */}
      <div style={{ display: "grid", gap: 12 }}>
        {filtered.map(p => {
          const dotColor = p.status === "Green" ? "#00E5A0" : p.status === "Yellow" ? "#FFB800" : "#FF4D6A";
          const isOpen   = selected?.id === p.id;
          return (
            <div key={p.id} className="card"
              style={{ padding: 20, cursor: "pointer", borderColor: isOpen ? "#00D4FF" : undefined }}
              onClick={() => setSelected(isOpen ? null : p)}>

              {/* Row */}
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 12, height: 12, borderRadius: "50%", flexShrink: 0, background: dotColor, boxShadow: `0 0 10px ${dotColor}` }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <span style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#4A5E8A" }}>{p.id}</span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: "#E8F0FF" }}>{p.name}</span>
                    <StatusTag status={p.phase} />
                  </div>
                  <div style={{ display: "flex", gap: 20, fontSize: 12, color: "#7A90C0" }}>
                    <span>Customer: {p.customer}</span>
                    <span>Site: {p.site}</span>
                    <span>Owner: {p.owner}</span>
                    <span>Milestone: {p.milestone}</span>
                    <span>Due: {p.dueDate}</span>
                  </div>
                </div>
                <div style={{ width: 140, textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#00D4FF", marginBottom: 6 }}>{p.progress}% Complete</div>
                  <ProgressBar value={p.progress} color={dotColor} />
                </div>
              </div>

              {/* Expanded detail */}
              {isOpen && (
                <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid #1E2D50", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>

                  {/* Milestones */}
                  <div>
                    <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10 }}>Milestones</div>
                    {[
                      { name: "R&D Complete",          done: true },
                      { name: "Proto Build",            done: p.progress > 30 },
                      { name: "NPI Qualification",      done: p.progress > 50 },
                      { name: "PPAP Submission",        done: p.progress > 70 },
                      { name: "Mass Production",        done: p.progress > 90 },
                    ].map((m, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <div style={{ width: 16, height: 16, borderRadius: "50%", background: m.done ? "#00E5A0" : "#1E2D50", border: `2px solid ${m.done ? "#00E5A0" : "#243560"}`, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: m.done ? "#C0D0F0" : "#4A5E8A" }}>{m.name}</span>
                      </div>
                    ))}
                  </div>

                  {/* Stage Gates */}
                  <div>
                    <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10 }}>Stage Gates</div>
                    {[
                      { gate: "Requirements Traceability", status: "Complete" },
                      { gate: "Design Review",             status: p.phase !== "R&D" ? "Complete" : "In Progress" },
                      { gate: "Prototype Iteration",       status: p.phase === "Production" ? "Complete" : "Pending" },
                      { gate: "Qualification Checklist",   status: p.phase === "Production" ? "Complete" : "Pending" },
                    ].map((g, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 12 }}>
                        <span style={{ color: "#7A90C0" }}>{g.gate}</span>
                        <StatusTag status={g.status} />
                      </div>
                    ))}
                  </div>

                  {/* BOM & Docs */}
                  <div>
                    <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10 }}>BOM & Documents</div>
                    {["BOM Rev 3.2", "Drawing DWG-001", "ECO-2024-007", "FAI Report", "PPAP Package"].map((d, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <span style={{ fontSize: 12, color: "#7A90C0" }}>{d}</span>
                        <button className="btn-secondary" style={{ padding: "3px 10px", fontSize: 10 }}>View</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Program modal */}
      {showAdd && (
        <Modal title="New Program" onClose={() => setShowAdd(false)}>
          <div style={{ display: "grid", gap: 14 }}>
            {[
              ["Program Name",    "text",   "e.g. Motor Controller v4"],
              ["Customer",        "text",   "Customer name"],
              ["Site / Facility", "text",   "Plant A, B, C…"],
              ["Program Manager", "text",   "Owner name"],
            ].map(([l, t, p]) => (
              <div key={l}>
                <label style={{ fontSize: 11, color: "#7A90C0", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6, display: "block" }}>{l}</label>
                <input type={t} placeholder={p} />
              </div>
            ))}
            <div>
              <label style={{ fontSize: 11, color: "#7A90C0", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6, display: "block" }}>Phase</label>
              <select><option>R&D</option><option>NPI</option><option>Production</option></select>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button className="btn-primary"    onClick={() => setShowAdd(false)} style={{ flex: 1 }}>Create Program</button>
              <button className="btn-secondary"  onClick={() => setShowAdd(false)} style={{ flex: 1 }}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ProgramsModule;

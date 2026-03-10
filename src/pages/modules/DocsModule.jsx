// =============================================================
// src/pages/modules/DocsModule.jsx
// Documents & Collaboration — versioning, threads, knowledge base
// FIXED:
//   • + Upload Document  → file picker modal, adds doc to table
//   • View (document)    → detail modal with metadata + preview
//   • + New Thread       → modal form, adds thread to list
//   • Send (chat)        → message appends live in chat panel
//   • Open (knowledge)   → article viewer modal
// =============================================================

import { useState, useRef, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { SectionHeader, SearchBar, Modal } from "../../components/ui/UIComponents";
import StatusTag from "../../components/ui/StatusTag";
import Icon from "../../components/ui/Icon";
import { MOCK_DOCUMENTS, MOCK_PROGRAMS } from "../../data/mockData";

// ── Reusable labelled field ──────────────────────────────────
const Field = ({ label, error, children }) => (
  <div>
    <label style={{
      fontSize: 11, color: "#7A90C0", textTransform: "uppercase",
      letterSpacing: "0.5px", marginBottom: 6, display: "block",
    }}>
      {label}
    </label>
    {children}
    {error && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: 4 }}>{error}</div>}
  </div>
);

// ── Success screen ───────────────────────────────────────────
const SuccessScreen = ({ message, sub = "Updating…" }) => (
  <div style={{ textAlign: "center", padding: "28px 0" }}>
    <div style={{
      width: 56, height: 56, borderRadius: "50%",
      background: "rgba(0,229,160,0.15)", border: "2px solid #00E5A0",
      display: "flex", alignItems: "center", justifyContent: "center",
      margin: "0 auto 16px",
    }}>
      <span style={{ fontSize: 24, color: "#00E5A0" }}>✓</span>
    </div>
    <div style={{ fontSize: 16, fontWeight: 700, color: "#00E5A0", fontFamily: "Rajdhani", marginBottom: 6 }}>
      {message}
    </div>
    <div style={{ fontSize: 12, color: "#7A90C0" }}>{sub}</div>
  </div>
);

// ── File type icon ───────────────────────────────────────────
const fileIcon = (ext) => {
  const e = ext?.toLowerCase();
  if (e === "pdf")  return { icon: "📄", color: "#FF4D6A"  };
  if (e === "xlsx" || e === "xls") return { icon: "📊", color: "#00E5A0" };
  if (e === "docx" || e === "doc") return { icon: "📝", color: "#00D4FF" };
  if (e === "pptx" || e === "ppt") return { icon: "📑", color: "#FFB800" };
  if (e === "dwg" || e === "step") return { icon: "📐", color: "#8B5CF6" };
  return { icon: "📁", color: "#7A90C0" };
};

const fmt = (bytes) =>
  !bytes ? "—"
  : bytes < 1024 ? `${bytes} B`
  : bytes < 1048576 ? `${(bytes / 1024).toFixed(0)} KB`
  : `${(bytes / 1048576).toFixed(1)} MB`;

// ════════════════════════════════════════════════════════════
// UPLOAD DOCUMENT MODAL
// ════════════════════════════════════════════════════════════
const UploadDocModal = ({ onClose, onAdd }) => {
  const fileInputRef = useRef(null);
  const [file,    setFile]    = useState(null);
  const [dragging,setDragging]= useState(false);
  const [form,    setForm]    = useState({
    title: "", type: "PPAP", program: "", version: "v1.0", status: "Draft",
  });
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    // Auto-fill title from filename if blank
    if (!form.title) {
      set("title", f.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "));
    }
  };

  const validate = () => {
    const e = {};
    if (!file)         e.file    = "Please select a file";
    if (!form.title)   e.title   = "Document title is required";
    if (!form.program) e.program = "Program is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSuccess(true);
    const ext = file.name.split(".").pop();
    const today = new Date().toISOString().slice(0, 10);
    setTimeout(() => {
      onAdd({
        id:      `DOC${String(Date.now()).slice(-5)}`,
        title:   form.title,
        type:    form.type,
        program: form.program,
        version: form.version,
        status:  form.status,
        date:    today,
        owner:   "You",
        size:    fmt(file.size),
        ext,
        filename: file.name,
      });
      onClose();
    }, 1200);
  };

  return (
    <Modal title="Upload Document" onClose={onClose}>
      {success ? <SuccessScreen message="Document Uploaded!" sub="Adding to library…" /> : (
        <div style={{ display: "grid", gap: 14 }}>

          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? "#00D4FF" : file ? "#00E5A0" : "#1E2D50"}`,
              borderRadius: 10, padding: "28px 20px", textAlign: "center", cursor: "pointer",
              background: dragging ? "rgba(0,212,255,0.05)" : file ? "rgba(0,229,160,0.04)" : "transparent",
              transition: "all 0.2s",
            }}>
            <input ref={fileInputRef} type="file" style={{ display: "none" }}
              onChange={e => handleFile(e.target.files[0])} />
            {file ? (
              <div>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{fileIcon(file.name.split(".").pop()).icon}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#00E5A0" }}>{file.name}</div>
                <div style={{ fontSize: 12, color: "#4A5E8A", marginTop: 4 }}>{fmt(file.size)}</div>
                <div style={{ fontSize: 11, color: "#7A90C0", marginTop: 6 }}>Click to change file</div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📂</div>
                <div style={{ fontSize: 14, color: "#7A90C0" }}>
                  {dragging ? "Drop to upload" : "Click to browse or drag & drop"}
                </div>
                <div style={{ fontSize: 12, color: "#4A5E8A", marginTop: 4 }}>PDF, DOCX, XLSX, PPTX, DWG, STEP…</div>
              </div>
            )}
          </div>
          {errors.file && <div style={{ fontSize: 11, color: "#FF4D6A", marginTop: -8 }}>{errors.file}</div>}

          {/* Title */}
          <Field label="Document Title *" error={errors.title}>
            <input placeholder="e.g. Alpha-X PPAP Package Rev 3"
              value={form.title} onChange={e => set("title", e.target.value)}
              style={{ borderColor: errors.title ? "#FF4D6A" : undefined }} />
          </Field>

          {/* Type + Program */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Document Type">
              <select value={form.type} onChange={e => set("type", e.target.value)}>
                {["PPAP","BOM","Test Report","Drawing","Specification","SOP","Certificate","Other"].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Program *" error={errors.program}>
              <select value={form.program} onChange={e => set("program", e.target.value)}
                style={{ borderColor: errors.program ? "#FF4D6A" : undefined }}>
                <option value="">— Select —</option>
                {MOCK_PROGRAMS.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
            </Field>
          </div>

          {/* Version + Status */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Version">
              <input placeholder="e.g. v2.1" value={form.version}
                onChange={e => set("version", e.target.value)} />
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={e => set("status", e.target.value)}>
                {["Draft","In Review","Approved","Released","Obsolete"].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn-primary"   onClick={handleSubmit} style={{ flex: 1, padding: "11px" }}>
              ⬆ Upload Document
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
// VIEW DOCUMENT MODAL
// ════════════════════════════════════════════════════════════
const ViewDocModal = ({ doc, onClose }) => {
  const ext = doc.ext || doc.type?.toLowerCase().replace(/\s+/g, "") || "pdf";
  const { icon, color } = fileIcon(ext);
  const statusColor = doc.status === "Approved" || doc.status === "Released" ? "#00E5A0"
    : doc.status === "In Review" ? "#FFB800"
    : doc.status === "Draft"     ? "#00D4FF"
    : "#7A90C0";

  return (
    <Modal title="Document Details" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

        {/* Header */}
        <div style={{
          background: "#0A0E1A", borderRadius: 8, padding: "18px 20px",
          border: "1px solid #1E2D50", display: "flex", gap: 16, alignItems: "flex-start",
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: 10, flexShrink: 0,
            background: `${color}18`, border: `1px solid ${color}44`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24,
          }}>
            {icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani", marginBottom: 4 }}>
              {doc.title}
            </div>
            <div style={{ fontSize: 12, color: "#7A90C0" }}>
              {doc.program} · {doc.owner} · {doc.date}
            </div>
          </div>
          <StatusTag status={doc.status} />
        </div>

        {/* Meta grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[
            { label: "Version",  value: doc.version, color: "#00D4FF"    },
            { label: "Type",     value: doc.type,    color: "#8B5CF6"    },
            { label: "Size",     value: doc.size,    color: "#7A90C0"    },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              background: "#0A0E1A", borderRadius: 8, padding: "12px 16px",
              border: "1px solid #1E2D50", textAlign: "center",
            }}>
              <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color, fontFamily: "Rajdhani" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Preview area — simulated */}
        <div style={{
          background: "#0A0E1A", borderRadius: 8, border: "1px solid #1E2D50",
          minHeight: 160, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 12,
          padding: 24,
        }}>
          <div style={{ fontSize: 40 }}>{icon}</div>
          <div style={{ fontSize: 13, color: "#C0D0F0", fontWeight: 600 }}>{doc.filename || `${doc.title}.${ext}`}</div>
          <div style={{ fontSize: 12, color: "#4A5E8A" }}>
            Preview not available in this environment
          </div>
          <button className="btn-primary" style={{ padding: "8px 24px", fontSize: 13, marginTop: 4 }}>
            ↓ Download File
          </button>
        </div>

        {/* Version history */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", fontFamily: "Rajdhani", marginBottom: 10 }}>
            Version History
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              { ver: doc.version,  date: doc.date,       note: "Current version",      active: true  },
              { ver: "v1.1",       date: "2023-12-01",   note: "Minor revision",       active: false },
              { ver: "v1.0",       date: "2023-11-15",   note: "Initial release",      active: false },
            ].map(v => (
              <div key={v.ver} style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "9px 14px", background: v.active ? "rgba(0,212,255,0.06)" : "#0A0E1A",
                borderRadius: 6, border: `1px solid ${v.active ? "rgba(0,212,255,0.2)" : "#1E2D50"}`,
              }}>
                <span style={{ fontFamily: "Share Tech Mono", fontSize: 12, color: v.active ? "#00D4FF" : "#4A5E8A", minWidth: 36 }}>
                  {v.ver}
                </span>
                <span style={{ fontSize: 11, color: "#7A90C0", flex: 1 }}>{v.note}</span>
                <span style={{ fontSize: 11, color: "#4A5E8A" }}>{v.date}</span>
                {v.active && (
                  <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 10, background: "rgba(0,212,255,0.15)", color: "#00D4FF", border: "1px solid rgba(0,212,255,0.3)" }}>
                    CURRENT
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-secondary" onClick={onClose} style={{ flex: 1, padding: "10px" }}>Close</button>
        </div>
      </div>
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// NEW THREAD MODAL
// ════════════════════════════════════════════════════════════
const NewThreadModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({ title: "", program: "", participants: "", note: "" });
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.title)   e.title   = "Thread title is required";
    if (!form.program) e.program = "Program is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSuccess(true);
    setTimeout(() => {
      onAdd({
        title:        form.title,
        program:      form.program,
        messages:     1,
        last:         "just now",
        participants: form.participants
          ? form.participants.split(",").filter(Boolean).length + 1
          : 1,
        note:         form.note || "Thread created.",
      });
      onClose();
    }, 1200);
  };

  return (
    <Modal title="New Discussion Thread" onClose={onClose}>
      {success ? <SuccessScreen message="Thread Created!" sub="Opening thread…" /> : (
        <div style={{ display: "grid", gap: 14 }}>
          <Field label="Thread Title *" error={errors.title}>
            <input placeholder="e.g. BMS Rev 4 Design Review"
              value={form.title} onChange={e => set("title", e.target.value)}
              style={{ borderColor: errors.title ? "#FF4D6A" : undefined }} />
          </Field>

          <Field label="Related Program *" error={errors.program}>
            <select value={form.program} onChange={e => set("program", e.target.value)}
              style={{ borderColor: errors.program ? "#FF4D6A" : undefined }}>
              <option value="">— Select —</option>
              {MOCK_PROGRAMS.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
              <option value="Supply Chain">Supply Chain</option>
              <option value="Quality">Quality</option>
              <option value="General">General</option>
            </select>
          </Field>

          <Field label="Invite Participants (optional)">
            <input placeholder="e.g. sarah@nexgile.com, bob@customer.com"
              value={form.participants} onChange={e => set("participants", e.target.value)} />
            <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 4 }}>Comma-separated emails</div>
          </Field>

          <Field label="Opening Message (optional)">
            <textarea rows={3} placeholder="Context or first message for this thread…"
              value={form.note} onChange={e => set("note", e.target.value)}
              style={{ resize: "vertical" }} />
          </Field>

          <div style={{
            background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.15)",
            borderRadius: 6, padding: "10px 14px", fontSize: 12, color: "#7A90C0",
          }}>
            💬 Thread starts with 1 message and will appear at the top of the list.
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn-primary"   onClick={handleSubmit} style={{ flex: 1, padding: "11px" }}>
              ✚ Create Thread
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
// KNOWLEDGE ARTICLE MODAL
// ════════════════════════════════════════════════════════════
const ARTICLE_CONTENT = {
  "SMT Process Guidelines": {
    summary: "Standard operating procedures for Surface Mount Technology lines covering paste printing, placement, reflow, and inspection.",
    sections: [
      { heading: "Solder Paste Printing",  body: "Use type 4 solder paste. Stencil aperture ratio must exceed 0.66. Replace stencil after 50,000 prints or when inspection reveals >2% bridging defects." },
      { heading: "Component Placement",    body: "Maintain placement accuracy ±0.05mm for 0201 components. Vision system calibration required every shift. No placement within 0.3mm of board edge." },
      { heading: "Reflow Profile",         body: "Ramp rate max 3°C/sec. Peak temperature 245°C ±5°C. Time above liquidus (183°C) between 45–90 seconds. Cooling rate max 4°C/sec." },
      { heading: "AOI Inspection",         body: "100% AOI mandatory post-reflow. False-call rate target <0.5%. Any shift in false-call rate >1% triggers stencil and machine review." },
    ],
    version: "v3.2", lastUpdated: "2024-01-10", owner: "Alice Chen",
  },
  "IPC Soldering Standards": {
    summary: "IPC-A-610 and IPC J-STD-001 acceptability and workmanship standards for electronic assemblies.",
    sections: [
      { heading: "Class 3 Requirements",  body: "All production for aerospace and automotive customers defaults to IPC Class 3. Inspectors must hold current IPC-A-610 certification." },
      { heading: "Solder Joint Criteria", body: "Wetting angle must be between 0° and 90°. Minimum 75% fillet length for gull-wing leads. No cold joints, blow holes, or voids exceeding 25% of land area." },
      { heading: "ESD Controls",          body: "All IPC Class 3 boards handled in ESD-protected areas. Wrist straps verified each shift. Ionisers serviced monthly." },
    ],
    version: "v2.0", lastUpdated: "2023-11-01", owner: "Quality Team",
  },
};

const KnowledgeArticleModal = ({ item, onClose }) => {
  const article = ARTICLE_CONTENT[item] || {
    summary: `This article covers ${item} — standard procedures, guidelines and reference material maintained by the Nexgile engineering team.`,
    sections: [
      { heading: "Overview",     body: "This knowledge article is maintained by the engineering team and updated quarterly. Contact your program manager for the latest version." },
      { heading: "Key Points",   body: "Refer to the documents library for related files, specifications, and templates associated with this topic." },
      { heading: "Contacts",     body: "For questions, raise a collaboration thread and tag the relevant team. Response SLA is 1 business day for internal, 2 days for customer queries." },
    ],
    version: "v1.0", lastUpdated: "2024-01-01", owner: "Engineering",
  };

  return (
    <Modal title="Knowledge Base Article" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

        {/* Header */}
        <div style={{
          background: "#0A0E1A", borderRadius: 8, padding: "16px 20px",
          border: "1px solid #1E2D50",
        }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{
              width: 40, height: 40, borderRadius: 8, flexShrink: 0,
              background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
            }}>
              📖
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani" }}>{item}</div>
              <div style={{ fontSize: 12, color: "#7A90C0", marginTop: 4 }}>
                {article.owner} · {article.lastUpdated} · {article.version}
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div style={{
          background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)",
          borderRadius: 8, padding: "14px 16px", fontSize: 13, color: "#C0D0F0",
          lineHeight: 1.7,
        }}>
          {article.summary}
        </div>

        {/* Sections */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {article.sections.map((s, i) => (
            <div key={i} style={{
              background: "#0A0E1A", borderRadius: 8, padding: "14px 16px",
              border: "1px solid #1E2D50",
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#00D4FF", fontFamily: "Rajdhani", marginBottom: 8 }}>
                {s.heading}
              </div>
              <div style={{ fontSize: 13, color: "#C0D0F0", lineHeight: 1.7 }}>{s.body}</div>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-secondary" style={{ flex: 1, padding: "10px" }} onClick={onClose}>
            Close
          </button>
          <button className="btn-secondary" style={{ padding: "10px 20px" }}>
            ↓ Export PDF
          </button>
        </div>
      </div>
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// STATIC DATA
// ════════════════════════════════════════════════════════════
const INITIAL_THREADS = [
  { title: "Alpha-X PPAP Review",       program: "Alpha-X Drive Controller", messages: 12, last: "2h ago",  participants: 4, note: "PPAP package uploaded, please review section 3." },
  { title: "BMS Proto Build Issues",    program: "BMS Module v3",            messages: 8,  last: "5h ago",  participants: 3, note: "Proto build has 3 open issues on connector J4." },
  { title: "Supply disruption — MOSFET",program: "Supply Chain",             messages: 24, last: "1d ago",  participants: 6, note: "MOSFET lead time extended to 16 weeks. Mitigation options being reviewed." },
];

const INITIAL_CHAT = [
  { user: "Alice Chen",  msg: "PPAP package uploaded, please review section 3.",                           time: "9:00 AM",  self: true  },
  { user: "TechCorp QE", msg: "Reviewed sections 1–2. Section 3 needs revision on the control plan.",     time: "10:30 AM", self: false },
  { user: "Alice Chen",  msg: "Updated control plan attached. Rev 3.3 now includes the rework station.",  time: "11:15 AM", self: true  },
  { user: "TechCorp QE", msg: "Looks good. Approval pending sign-off from our director.",                  time: "2:00 PM",  self: false },
];

const KNOWLEDGE = [
  { cat: "Processes",      items: ["SMT Process Guidelines","IPC Soldering Standards","AOI Setup Procedures","First Article Inspection Guide"] },
  { cat: "Capabilities",   items: ["Equipment List & Specs","Test Capabilities Matrix","Certifications Overview","Capacity by Site"] },
  { cat: "Test Procedures",items: ["Functional Test Protocol v2","Burn-in Test Standard","ICT Test Coverage Report","Environmental Test Spec"] },
  { cat: "Training & FAQs",items: ["New Customer Onboarding","Portal User Guide","Quality Alert Process","Contact Directory & SLAs"] },
];

// ════════════════════════════════════════════════════════════
// MAIN MODULE
// ════════════════════════════════════════════════════════════
const DocsModule = () => {
  const { toast } = useApp();
  const [tab,          setTab]         = useState("docs");
  const [search,       setSearch]      = useState("");

  // Docs tab state
  const [docs,         setDocs]        = useState(MOCK_DOCUMENTS);
  const [showUpload,   setShowUpload]  = useState(false);
  const [viewDoc,      setViewDoc]     = useState(null);

  // Collab tab state
  const [threads,      setThreads]     = useState(INITIAL_THREADS);
  const [activeThread, setActiveThread]= useState(INITIAL_THREADS[0]);
  const [chatMessages, setChatMessages]= useState(INITIAL_CHAT);
  const [msgInput,     setMsgInput]    = useState("");
  const [showNewThread,setShowNewThread]= useState(false);
  const chatEndRef = useRef(null);

  // Knowledge tab state
  const [openArticle,  setOpenArticle] = useState(null);

  // Auto-scroll chat on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Send chat message
  const handleSend = () => {
    const text = msgInput.trim();
    if (!text) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setChatMessages(prev => [...prev, { user: "You", msg: text, time, self: true }]);
    toast.info("Message sent");
    setMsgInput("");
    // Update thread message count
    setThreads(prev => prev.map(t =>
      t.title === activeThread.title ? { ...t, messages: t.messages + 1, last: "just now" } : t
    ));
  };

  const filteredDocs = docs.filter(d =>
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionHeader
        title="Collaboration, Documents & Knowledge"
        subtitle="Versioning, approvals, engineering viewers, knowledge base"
      />

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 8 }}>
        {[["docs","Documents"],["collab","Collaboration"],["knowledge","Knowledge Base"]].map(([k, v]) => (
          <button key={k} onClick={() => setTab(k)}
            className={tab === k ? "btn-primary" : "btn-secondary"}
            style={{ padding: "8px 14px" }}>
            {v}
          </button>
        ))}
      </div>

      {/* ─── Documents ─── */}
      {tab === "docs" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <SearchBar placeholder="Search documents…" value={search}
                onChange={e => setSearch(e.target.value)} />
            </div>
            {/* ✅ Upload Document — opens file picker modal */}
            <button className="btn-primary" onClick={() => setShowUpload(true)}>
              + Upload Document
            </button>
            <button className="btn-secondary">↓ Bulk Download</button>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table>
              <thead>
                <tr><th>Title</th><th>Type</th><th>Program</th><th>Version</th><th>Status</th><th>Date</th><th>Owner</th><th>Size</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredDocs.map(d => {
                  const { icon } = fileIcon(d.ext || "pdf");
                  return (
                    <tr key={d.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 14 }}>{icon}</span>
                          <span style={{ fontSize: 13, color: "#E8F0FF" }}>{d.title}</span>
                        </div>
                      </td>
                      <td><span className="tag tag-blue" style={{ fontSize: 10 }}>{d.type}</span></td>
                      <td style={{ fontSize: 12, color: "#7A90C0" }}>{d.program}</td>
                      <td style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#00D4FF" }}>{d.version}</td>
                      <td><StatusTag status={d.status} /></td>
                      <td style={{ color: "#7A90C0", fontSize: 12 }}>{d.date}</td>
                      <td style={{ color: "#7A90C0", fontSize: 12 }}>{d.owner}</td>
                      <td style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#4A5E8A" }}>{d.size}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          {/* ✅ View — opens document detail modal */}
                          <button className="btn-secondary"
                            style={{ padding: "3px 10px", fontSize: 11 }}
                            onClick={() => setViewDoc(d)}>
                            View
                          </button>
                          <button className="btn-secondary" style={{ padding: "3px 10px", fontSize: 11 }}>↓</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredDocs.length === 0 && (
              <div style={{ textAlign: "center", padding: "32px 0", color: "#4A5E8A", fontSize: 13 }}>
                No documents match your search.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Collaboration ─── */}
      {tab === "collab" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

          {/* Thread list */}
          <div className="card" style={{ padding: 20 }}>
            <SectionHeader
              title="Project Threads"
              action={
                <button className="btn-primary" onClick={() => setShowNewThread(true)}>
                  + New Thread
                </button>
              }
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {threads.map(t => (
                <div
                  key={t.title}
                  onClick={() => {
                    setActiveThread(t);
                    // Reset chat to a contextual first message for this thread
                    setChatMessages([
                      { user: "System", msg: `Thread: "${t.title}"`, time: "—", self: false },
                      { user: "You",    msg: t.note || "Thread opened.", time: "now", self: true },
                    ]);
                  }}
                  style={{
                    padding: 14, borderRadius: 8, cursor: "pointer", transition: "all 0.15s",
                    background: activeThread?.title === t.title
                      ? "rgba(0,212,255,0.08)" : "#0A0E1A",
                    border: `1px solid ${activeThread?.title === t.title
                      ? "rgba(0,212,255,0.3)" : "#1E2D50"}`,
                  }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF" }}>{t.title}</span>
                    <span style={{ fontSize: 11, color: "#4A5E8A" }}>{t.last}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#7A90C0", marginBottom: 8 }}>{t.program}</div>
                  <div style={{ display: "flex", gap: 12, fontSize: 11, color: "#4A5E8A" }}>
                    <span>💬 {t.messages} messages</span>
                    <span>👥 {t.participants} participants</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat panel */}
          <div className="card" style={{ padding: 20, display: "flex", flexDirection: "column" }}>
            <SectionHeader title={activeThread?.title || "Select a thread"} />

            {/* Messages */}
            <div style={{
              flex: 1, height: 260, overflowY: "auto",
              display: "flex", flexDirection: "column", gap: 12,
              marginBottom: 16, paddingRight: 4,
            }}>
              {chatMessages.map((m, i) => (
                <div key={i} style={{
                  display: "flex", gap: 10,
                  justifyContent: m.self ? "flex-end" : "flex-start",
                }}>
                  {!m.self && (
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: "#1E2D50", flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 10, color: "#00D4FF",
                    }}>
                      {m.user.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                  )}
                  <div style={{
                    maxWidth: "75%", padding: "8px 12px", borderRadius: 8,
                    background: m.self ? "rgba(0,212,255,0.15)" : "#1A2444",
                    border: `1px solid ${m.self ? "rgba(0,212,255,0.3)" : "#243560"}`,
                  }}>
                    <div style={{ fontSize: 10, color: "#4A5E8A", marginBottom: 4 }}>
                      {m.user} · {m.time}
                    </div>
                    <div style={{ fontSize: 12, color: "#C0D0F0" }}>{m.msg}</div>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* ✅ Send — message appends live */}
            <div style={{ display: "flex", gap: 8 }}>
              <input
                placeholder="Type a message…"
                style={{ flex: 1 }}
                value={msgInput}
                onChange={e => setMsgInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              />
              <button
                className="btn-primary"
                style={{ padding: "8px 16px", opacity: msgInput.trim() ? 1 : 0.5 }}
                onClick={handleSend}
                disabled={!msgInput.trim()}>
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Knowledge Base ─── */}
      {tab === "knowledge" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {KNOWLEDGE.map(c => (
            <div key={c.cat} className="card" style={{ padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "Rajdhani", color: "#00D4FF", marginBottom: 14 }}>
                {c.cat}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {c.items.map(item => (
                  <div key={item} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "8px 12px", background: "#0A0E1A", borderRadius: 6,
                    border: "1px solid #1E2D50", transition: "border-color 0.15s",
                  }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <Icon name="docs" size={13} color="#4A5E8A" />
                      <span style={{ fontSize: 12, color: "#C0D0F0" }}>{item}</span>
                    </div>
                    {/* ✅ Open — opens article viewer modal */}
                    <button
                      className="btn-secondary"
                      style={{ padding: "3px 10px", fontSize: 10 }}
                      onClick={() => setOpenArticle(item)}>
                      Open
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ════ MODALS ════ */}

      {showUpload && (
        <UploadDocModal
          onClose={() => setShowUpload(false)}
          onAdd={(doc) => { setDocs(prev => [doc, ...prev]); toast.success(`"${doc.title}" uploaded`); }}
        />
      )}

      {viewDoc && (
        <ViewDocModal doc={viewDoc} onClose={() => setViewDoc(null)} />
      )}

      {showNewThread && (
        <NewThreadModal
          onClose={() => setShowNewThread(false)}
          onAdd={(t) => {
            setThreads(prev => [t, ...prev]);
            setActiveThread(t);
            setChatMessages([
              { user: "System", msg: `Thread created: "${t.title}"`, time: "now", self: false },
              { user: "You",    msg: t.note || "Thread opened.",     time: "now", self: true  },
            ]);
          }}
        />
      )}

      {openArticle && (
        <KnowledgeArticleModal item={openArticle} onClose={() => setOpenArticle(null)} />
      )}
    </div>
  );
};

export default DocsModule;

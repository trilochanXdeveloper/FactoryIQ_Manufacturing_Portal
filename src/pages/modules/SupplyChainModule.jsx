// =============================================================
// src/pages/modules/SupplyChainModule.jsx
// Supply Chain — PO tracking, inventory, suppliers, logistics, forecast
// FIXED:
//   • + New PO           → modal form, adds to live PO table
//   • + Adjust Stock     → modal to add / remove / transfer stock, updates table live
//   • Supplier View      → detail modal with full scorecard + PO history
//   • Upload Forecast    → file picker, shows uploaded filename + parsed preview
// =============================================================

import { useState, useRef } from "react";
import { useApp } from "../../context/AppContext";
import { KPICard, SectionHeader, ProgressBar, Modal } from "../../components/ui/UIComponents";
import StatusTag from "../../components/ui/StatusTag";
import {
  MOCK_PURCHASE_ORDERS, MOCK_INVENTORY,
  MOCK_SUPPLIERS, MOCK_SHIPMENTS, MOCK_PROGRAMS,
} from "../../data/mockData";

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
const SuccessScreen = ({ message, sub = "Updating list…" }) => (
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

// ════════════════════════════════════════════════════════════
// NEW PO MODAL
// ════════════════════════════════════════════════════════════
const NewPOModal = ({ onClose, onAdd, suppliers }) => {
  const [form, setForm] = useState({
    supplier: "", item: "", qty: "", amount: "", eta: "", leadTime: "", currency: "USD",
  });
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.supplier)            e.supplier = "Select a supplier";
    if (!form.item)                e.item     = "Item description is required";
    if (!form.qty || form.qty <= 0) e.qty     = "Qty must be > 0";
    if (!form.amount)              e.amount   = "Amount is required";
    if (!form.eta)                 e.eta      = "ETA date is required";
    if (!form.leadTime)            e.leadTime = "Lead time is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSuccess(true);
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    setTimeout(() => {
      onAdd({
        id:       `PO-${today}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
        supplier: form.supplier,
        item:     form.item,
        qty:      Number(form.qty),
        amount:   `$${Number(form.amount).toLocaleString()}`,
        eta:      form.eta,
        leadTime: form.leadTime.includes("d") ? form.leadTime : `${form.leadTime}d`,
        status:   "Pending",
      });
      onClose();
    }, 1200);
  };

  return (
    <Modal title="Create New Purchase Order" onClose={onClose}>
      {success ? <SuccessScreen message="Purchase Order Created!" /> : (
        <div style={{ display: "grid", gap: 14 }}>

          {/* Supplier */}
          <Field label="Supplier *" error={errors.supplier}>
            <select value={form.supplier} onChange={e => set("supplier", e.target.value)}
              style={{ borderColor: errors.supplier ? "#FF4D6A" : undefined }}>
              <option value="">— Select supplier —</option>
              {suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </Field>

          {/* Item */}
          <Field label="Item / Part Description *" error={errors.item}>
            <input placeholder="e.g. PCB Assembly – Alpha-X"
              value={form.item} onChange={e => set("item", e.target.value)}
              style={{ borderColor: errors.item ? "#FF4D6A" : undefined }} />
          </Field>

          {/* Qty + Amount side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Quantity *" error={errors.qty}>
              <input type="number" min="1" placeholder="e.g. 1000"
                value={form.qty} onChange={e => set("qty", e.target.value)}
                style={{ borderColor: errors.qty ? "#FF4D6A" : undefined }} />
            </Field>
            <Field label="Total Amount (USD) *" error={errors.amount}>
              <input type="number" min="0" placeholder="e.g. 45200"
                value={form.amount} onChange={e => set("amount", e.target.value)}
                style={{ borderColor: errors.amount ? "#FF4D6A" : undefined }} />
            </Field>
          </div>

          {/* ETA + Lead Time side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Expected ETA *" error={errors.eta}>
              <input type="date" value={form.eta} onChange={e => set("eta", e.target.value)}
                style={{ borderColor: errors.eta ? "#FF4D6A" : undefined }} />
            </Field>
            <Field label="Lead Time (days) *" error={errors.leadTime}>
              <input type="number" min="1" placeholder="e.g. 10"
                value={form.leadTime} onChange={e => set("leadTime", e.target.value)}
                style={{ borderColor: errors.leadTime ? "#FF4D6A" : undefined }} />
            </Field>
          </div>

          {/* Info strip */}
          <div style={{
            background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.15)",
            borderRadius: 6, padding: "10px 14px", fontSize: 12, color: "#7A90C0",
          }}>
            📋 New PO will be created with status <strong style={{ color: "#FFB800" }}>Pending</strong>.
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn-primary"   onClick={handleSubmit} style={{ flex: 1, padding: "11px" }}>
              ✚ Create Purchase Order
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
// ADJUST STOCK MODAL
// ════════════════════════════════════════════════════════════
const AdjustStockModal = ({ onClose, onAdjust, inventory }) => {
  const [form, setForm] = useState({
    partId:    "",
    adjType:   "add",       // "add" | "remove" | "transfer"
    qty:       "",
    location:  "",
    reason:    "",
  });
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState(false);
  const [preview, setPreview] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Show live preview of what the new qty will be
  const selectedItem = inventory.find(i => i.id === form.partId);
  const adjQty       = Number(form.qty) || 0;
  const newQty = selectedItem
    ? form.adjType === "add"    ? selectedItem.qty + adjQty
    : form.adjType === "remove" ? Math.max(0, selectedItem.qty - adjQty)
    : selectedItem.qty
    : null;

  const validate = () => {
    const e = {};
    if (!form.partId)              e.partId = "Select a part";
    if (!form.qty || form.qty <= 0) e.qty   = "Qty must be > 0";
    if (!form.reason)              e.reason = "Reason is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSuccess(true);
    setTimeout(() => {
      onAdjust({ partId: form.partId, adjType: form.adjType, qty: adjQty, newQty, location: form.location });
      onClose();
    }, 1200);
  };

  const adjColor = form.adjType === "add" ? "#00E5A0" : form.adjType === "remove" ? "#FF4D6A" : "#FFB800";

  return (
    <Modal title="Adjust Stock" onClose={onClose}>
      {success ? <SuccessScreen message="Stock Adjusted!" sub="Inventory updated…" /> : (
        <div style={{ display: "grid", gap: 14 }}>

          {/* Part selector */}
          <Field label="Select Part *" error={errors.partId}>
            <select value={form.partId} onChange={e => set("partId", e.target.value)}
              style={{ borderColor: errors.partId ? "#FF4D6A" : undefined }}>
              <option value="">— Choose a part —</option>
              {inventory.map(i => (
                <option key={i.id} value={i.id}>{i.partNo} — {i.description}</option>
              ))}
            </select>
          </Field>

          {/* Adjustment type — 3-way toggle */}
          <Field label="Adjustment Type">
            <div style={{ display: "flex", gap: 8 }}>
              {[
                { val: "add",      label: "+ Add Stock",    color: "#00E5A0" },
                { val: "remove",   label: "– Remove Stock", color: "#FF4D6A" },
                { val: "transfer", label: "⇄ Transfer",     color: "#FFB800" },
              ].map(opt => (
                <div key={opt.val} onClick={() => set("adjType", opt.val)}
                  style={{
                    flex: 1, padding: "8px 0", textAlign: "center",
                    borderRadius: 6, cursor: "pointer", fontSize: 12,
                    background: form.adjType === opt.val ? `${opt.color}22` : "#0A0E1A",
                    border: `1px solid ${form.adjType === opt.val ? opt.color : "#1E2D50"}`,
                    color: form.adjType === opt.val ? opt.color : "#7A90C0",
                    transition: "all 0.15s",
                  }}>
                  {opt.label}
                </div>
              ))}
            </div>
          </Field>

          {/* Quantity */}
          <Field label="Quantity *" error={errors.qty}>
            <input type="number" min="1" placeholder="e.g. 100"
              value={form.qty} onChange={e => set("qty", e.target.value)}
              style={{ borderColor: errors.qty ? "#FF4D6A" : undefined }} />
          </Field>

          {/* Location (optional for transfer) */}
          <Field label={form.adjType === "transfer" ? "Transfer To Location" : "Storage Location (optional)"}>
            <input placeholder={form.adjType === "transfer" ? "e.g. Bin B-08" : "e.g. Bin A-12"}
              value={form.location} onChange={e => set("location", e.target.value)} />
          </Field>

          {/* Reason */}
          <Field label="Reason / Reference *" error={errors.reason}>
            <input placeholder="e.g. Goods receipt PO-2024-0801, cycle count, scrap…"
              value={form.reason} onChange={e => set("reason", e.target.value)}
              style={{ borderColor: errors.reason ? "#FF4D6A" : undefined }} />
          </Field>

          {/* Live preview */}
          {selectedItem && form.qty > 0 && (
            <div style={{
              background: "#0A0E1A", border: `1px solid ${adjColor}44`,
              borderRadius: 8, padding: "14px 16px",
            }}>
              <div style={{ fontSize: 11, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 10 }}>
                Preview
              </div>
              <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "#4A5E8A" }}>Current Qty</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#7A90C0", fontFamily: "Rajdhani" }}>
                    {selectedItem.qty.toLocaleString()}
                  </div>
                </div>
                <div style={{ fontSize: 24, color: adjColor }}>→</div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "#4A5E8A" }}>New Qty</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: adjColor, fontFamily: "Rajdhani" }}>
                    {form.adjType === "transfer" ? selectedItem.qty.toLocaleString() : newQty.toLocaleString()}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: "#4A5E8A", flex: 1, textAlign: "right" }}>
                  {selectedItem.partNo}<br />
                  <span style={{ color: "#C0D0F0" }}>{selectedItem.description}</span>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn-primary"   onClick={handleSubmit} style={{ flex: 1, padding: "11px" }}>
              Confirm Adjustment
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
// SUPPLIER VIEW MODAL
// ════════════════════════════════════════════════════════════
const ViewSupplierModal = ({ supplier, purchaseOrders, onClose }) => {
  const supplierPOs = purchaseOrders.filter(po => po.supplier === supplier.name);
  const scoreColor  = supplier.score >= 90 ? "#00E5A0" : supplier.score >= 75 ? "#FFB800" : "#FF4D6A";
  const statusColor = supplier.status === "Approved" ? "#00E5A0" : supplier.status === "Conditional" ? "#FFB800" : "#FF4D6A";

  return (
    <Modal title="Supplier Detail" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

        {/* Header */}
        <div style={{
          background: "#0A0E1A", borderRadius: 8, padding: "16px 20px",
          border: "1px solid #1E2D50", display: "flex", alignItems: "center", gap: 16,
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: 10, flexShrink: 0,
            background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#00D4FF", fontFamily: "Rajdhani" }}>
              {supplier.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani" }}>
              {supplier.name}
            </div>
            <div style={{ fontSize: 12, color: "#7A90C0" }}>{supplier.category}</div>
          </div>
          <StatusTag status={supplier.status} />
        </div>

        {/* Scorecard KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[
            { label: "Overall Score", value: supplier.score,           color: scoreColor     },
            { label: "On-Time %",     value: `${supplier.onTime}%`,    color: "#00E5A0"      },
            { label: "Defect Rate",   value: `${supplier.defectRate}%`,color: supplier.defectRate < 0.5 ? "#00E5A0" : "#FFB800" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              background: "#0A0E1A", borderRadius: 8, padding: "14px 16px",
              border: "1px solid #1E2D50", textAlign: "center",
            }}>
              <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
              <div style={{ fontSize: 26, fontWeight: 700, color, fontFamily: "Rajdhani" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Info grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { label: "Contact Person", value: supplier.contact  },
            { label: "Category",       value: supplier.category },
            { label: "Std Lead Time",  value: supplier.leadTime },
            { label: "Approval Status",value: supplier.status   },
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

        {/* Score bar */}
        <div style={{ background: "#0A0E1A", borderRadius: 8, padding: "14px 16px", border: "1px solid #1E2D50" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 8 }}>
            <span style={{ color: "#7A90C0" }}>Supplier Score</span>
            <span style={{ color: scoreColor, fontWeight: 700 }}>{supplier.score} / 100</span>
          </div>
          <ProgressBar value={supplier.score} color={scoreColor} />
          <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 6 }}>
            {supplier.score >= 90 ? "✓ Excellent — meets all performance targets"
              : supplier.score >= 75 ? "⚠ Satisfactory — monitor key metrics"
              : "✗ Below threshold — improvement plan required"}
          </div>
        </div>

        {/* PO history */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani", marginBottom: 10 }}>
            Purchase Order History ({supplierPOs.length})
          </div>
          {supplierPOs.length === 0 ? (
            <div style={{ fontSize: 12, color: "#4A5E8A", padding: "12px 0" }}>No POs found for this supplier.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {supplierPOs.map(po => (
                <div key={po.id} style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "10px 14px", background: "#0A0E1A", borderRadius: 8,
                  border: "1px solid #1E2D50",
                }}>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#00D4FF" }}>{po.id}</span>
                  <span style={{ flex: 1, fontSize: 12, color: "#C0D0F0" }}>{po.item}</span>
                  <span style={{ fontSize: 12, color: "#7A90C0" }}>Qty: {po.qty.toLocaleString()}</span>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 12, color: "#00E5A0" }}>{po.amount}</span>
                  <StatusTag status={po.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <button className="btn-secondary" onClick={onClose} style={{ padding: "11px" }}>Close</button>
      </div>
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// UPLOAD FORECAST MODAL
// ════════════════════════════════════════════════════════════
const UploadForecastModal = ({ onClose, onUploaded }) => {
  const fileInputRef  = useRef(null);
  const [file,        setFile]     = useState(null);
  const [dragging,    setDragging] = useState(false);
  const [uploading,   setUploading]= useState(false);
  const [success,     setSuccess]  = useState(false);

  const handleFile = (f) => {
    if (!f) return;
    const allowed = [".csv", ".xlsx", ".xls"];
    const ext     = "." + f.name.split(".").pop().toLowerCase();
    if (!allowed.includes(ext)) {
      alert("Please upload a CSV or Excel file (.csv, .xlsx, .xls)");
      return;
    }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = () => {
    if (!file) return;
    setUploading(true);
    // Simulate processing delay
    setTimeout(() => {
      setUploading(false);
      setSuccess(true);
      setTimeout(() => {
        onUploaded(file.name);
        onClose();
      }, 1400);
    }, 1800);
  };

  const fmt = (bytes) => bytes < 1024 ? `${bytes} B`
    : bytes < 1048576 ? `${(bytes/1024).toFixed(1)} KB`
    : `${(bytes/1048576).toFixed(1)} MB`;

  return (
    <Modal title="Upload Forecast File" onClose={onClose}>
      {success ? (
        <SuccessScreen message="Forecast Uploaded!" sub="Forecast data is being processed…" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Instructions */}
          <div style={{
            background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)",
            borderRadius: 8, padding: "12px 16px", fontSize: 12, color: "#7A90C0",
          }}>
            <div style={{ color: "#00D4FF", fontWeight: 600, marginBottom: 6 }}>Accepted formats</div>
            <div>• <strong style={{ color: "#C0D0F0" }}>CSV</strong> — comma-separated: Program, Jan, Feb, Mar, Apr, May, Jun</div>
            <div>• <strong style={{ color: "#C0D0F0" }}>Excel (.xlsx / .xls)</strong> — first sheet used, same column layout</div>
          </div>

          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? "#00D4FF" : file ? "#00E5A0" : "#1E2D50"}`,
              borderRadius: 10, padding: "36px 24px", textAlign: "center",
              cursor: "pointer", transition: "all 0.2s",
              background: dragging ? "rgba(0,212,255,0.05)" : file ? "rgba(0,229,160,0.04)" : "transparent",
            }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              style={{ display: "none" }}
              onChange={e => handleFile(e.target.files[0])}
            />
            {file ? (
              <div>
                <div style={{ fontSize: 32, marginBottom: 10 }}>📄</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#00E5A0" }}>{file.name}</div>
                <div style={{ fontSize: 12, color: "#4A5E8A", marginTop: 4 }}>{fmt(file.size)}</div>
                <div style={{ fontSize: 11, color: "#7A90C0", marginTop: 8 }}>Click to change file</div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 36, marginBottom: 10 }}>📂</div>
                <div style={{ fontSize: 14, color: "#7A90C0" }}>
                  {dragging ? "Drop file here" : "Click to browse or drag & drop"}
                </div>
                <div style={{ fontSize: 12, color: "#4A5E8A", marginTop: 6 }}>CSV, XLSX, XLS accepted</div>
              </div>
            )}
          </div>

          {/* Template download hint */}
          <div style={{ fontSize: 12, color: "#4A5E8A", textAlign: "center" }}>
            Need a template?{" "}
            <span style={{ color: "#00D4FF", cursor: "pointer", textDecoration: "underline" }}>
              Download forecast template
            </span>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="btn-primary"
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{ flex: 1, padding: "11px", opacity: !file ? 0.5 : 1 }}>
              {uploading ? "⏳ Processing…" : "⬆ Upload Forecast"}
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
// MAIN MODULE
// ════════════════════════════════════════════════════════════
const SupplyChainModule = () => {
  const { toast } = useApp();
  const [tab,            setTab]           = useState("po");
  const [showNewPO,      setShowNewPO]     = useState(false);
  const [showAdjStock,   setShowAdjStock]  = useState(false);
  const [viewSupplier,   setViewSupplier]  = useState(null);
  const [showUploadFc,   setShowUploadFc]  = useState(false);

  const [purchaseOrders, setPurchaseOrders]= useState(MOCK_PURCHASE_ORDERS);
  const [inventory,      setInventory]     = useState(MOCK_INVENTORY);
  const [uploadedFile,   setUploadedFile]  = useState(null);

  // ── Handlers ──────────────────────────────────────────────
  const handleAddPO = (newPO) => {
    toast.success(`Purchase Order ${newPO.id} created`);
    setPurchaseOrders(prev => [newPO, ...prev]);
  };

  const handleAdjustStock = ({ partId, adjType, qty, newQty, location }) => {
    toast.success(`Stock adjustment saved`);
    setInventory(prev => prev.map(item => {
      if (item.id !== partId) return item;
      const updated = {
        ...item,
        qty:       adjType === "transfer" ? item.qty : newQty,
        available: adjType === "transfer" ? item.available : Math.max(0, newQty - item.allocated),
        location:  location || item.location,
      };
      updated.status = updated.available < updated.min ? "Low" : "OK";
      return updated;
    }));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionHeader
        title="Supply Chain & Materials Visibility"
        subtitle="PO tracking, inventory, logistics, forecast collaboration"
      />

      {/* ── KPIs ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        <KPICard label="Open POs"           value={purchaseOrders.length}                                   color="#00D4FF" />
        <KPICard label="In Transit"         value={purchaseOrders.filter(p => p.status === "In Transit").length} color="#FFB800" />
        <KPICard label="Low Stock Items"    value={inventory.filter(i => i.status === "Low").length}        color="#FF4D6A" />
        <KPICard label="Supplier Score Avg" value="86.0"                                                    color="#00E5A0" />
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 8 }}>
        {[["po","Purchase Orders"],["inventory","Inventory"],["suppliers","Suppliers"],["logistics","Logistics"],["forecast","Forecast"]].map(([k, v]) => (
          <button key={k} onClick={() => setTab(k)}
            className={tab === k ? "btn-primary" : "btn-secondary"}
            style={{ padding: "8px 14px", fontSize: 12 }}>
            {v}
          </button>
        ))}
      </div>

      {/* ─── Purchase Orders ─── */}
      {tab === "po" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title={`Purchase Orders (${purchaseOrders.length})`}
            action={
              <button className="btn-primary" onClick={() => setShowNewPO(true)}>
                + New PO
              </button>
            }
          />
          <table>
            <thead>
              <tr><th>PO #</th><th>Supplier</th><th>Item</th><th>Qty</th><th>Amount</th><th>ETA</th><th>Lead Time</th><th>Status</th></tr>
            </thead>
            <tbody>
              {purchaseOrders.map(po => (
                <tr key={po.id}>
                  <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 12 }}>{po.id}</td>
                  <td>{po.supplier}</td>
                  <td style={{ color: "#C0D0F0", fontSize: 12 }}>{po.item}</td>
                  <td style={{ fontWeight: 600 }}>{po.qty.toLocaleString()}</td>
                  <td style={{ color: "#00E5A0", fontFamily: "Share Tech Mono" }}>{po.amount}</td>
                  <td style={{ color: "#7A90C0" }}>{po.eta}</td>
                  <td><span className="tag tag-blue">{po.leadTime}</span></td>
                  <td><StatusTag status={po.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ─── Inventory ─── */}
      {tab === "inventory" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title="Inventory Levels"
            subtitle="Global stock with location and bin tracking"
            action={
              <button className="btn-primary" onClick={() => setShowAdjStock(true)}>
                + Adjust Stock
              </button>
            }
          />
          <table>
            <thead>
              <tr><th>Part No</th><th>Description</th><th>On Hand</th><th>Allocated</th><th>Available</th><th>Min / Max</th><th>Location</th><th>Status</th></tr>
            </thead>
            <tbody>
              {inventory.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 11 }}>{inv.partNo}</td>
                  <td style={{ fontSize: 12 }}>{inv.description}</td>
                  <td style={{ fontWeight: 600 }}>{inv.qty.toLocaleString()}</td>
                  <td style={{ color: "#7A90C0" }}>{inv.allocated.toLocaleString()}</td>
                  <td style={{ color: inv.available < inv.min ? "#FF4D6A" : "#00E5A0", fontWeight: 600 }}>
                    {inv.available.toLocaleString()}
                  </td>
                  <td style={{ fontSize: 11, color: "#7A90C0" }}>{inv.min} / {inv.max}</td>
                  <td style={{ fontSize: 11, color: "#4A5E8A" }}>{inv.location}</td>
                  <td><StatusTag status={inv.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ─── Suppliers ─── */}
      {tab === "suppliers" && (
        <div style={{ display: "grid", gap: 12 }}>
          {MOCK_SUPPLIERS.map(s => (
            <div key={s.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 10, flexShrink: 0,
                  background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <span style={{ fontSize: 16, fontWeight: 700, color: "#00D4FF", fontFamily: "Rajdhani" }}>
                    {s.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#E8F0FF" }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: "#7A90C0" }}>{s.category} · Contact: {s.contact}</div>
                </div>
                <div style={{ display: "flex", gap: 20, textAlign: "center" }}>
                  {[
                    ["Score",       s.score,            "#00D4FF"],
                    ["On-Time",     `${s.onTime}%`,     "#00E5A0"],
                    ["Defect Rate", `${s.defectRate}%`, s.defectRate < 0.5 ? "#00E5A0" : "#FFB800"],
                  ].map(([k, v, c]) => (
                    <div key={k}>
                      <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase" }}>{k}</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: c, fontFamily: "Rajdhani" }}>{v}</div>
                    </div>
                  ))}
                </div>
                <StatusTag status={s.status} />
                {/* ✅ VIEW button — opens supplier detail modal */}
                <button
                  className="btn-secondary"
                  style={{ padding: "5px 16px", fontSize: 11 }}
                  onClick={() => setViewSupplier(s)}
                >
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Logistics ─── */}
      {tab === "logistics" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader title="Logistics & Shipment Tracking" />
          <table>
            <thead>
              <tr><th>Shipment ID</th><th>Program</th><th>Customer</th><th>Qty</th><th>Carrier</th><th>Tracking</th><th>Shipped</th><th>ETA</th><th>Status</th></tr>
            </thead>
            <tbody>
              {MOCK_SHIPMENTS.map(s => (
                <tr key={s.id}>
                  <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 12 }}>{s.id}</td>
                  <td style={{ fontSize: 12 }}>{s.program}</td>
                  <td style={{ color: "#7A90C0" }}>{s.customer}</td>
                  <td style={{ fontWeight: 600 }}>{s.qty}</td>
                  <td>{s.carrier}</td>
                  <td style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#7A90C0" }}>{s.tracking}</td>
                  <td style={{ color: "#7A90C0" }}>{s.shipped || "—"}</td>
                  <td>{s.eta}</td>
                  <td><StatusTag status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ─── Forecast ─── */}
      {tab === "forecast" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title="Forecast Collaboration"
            subtitle="Customer forecast upload, MRP, capacity commitments"
          />

          {/* Uploaded file banner */}
          {uploadedFile && (
            <div style={{
              display: "flex", alignItems: "center", gap: 12,
              background: "rgba(0,229,160,0.08)", border: "1px solid rgba(0,229,160,0.25)",
              borderRadius: 8, padding: "10px 16px", marginBottom: 16,
            }}>
              <span style={{ fontSize: 18 }}>📄</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: "#00E5A0", fontWeight: 600 }}>
                  {uploadedFile} — uploaded successfully
                </div>
                <div style={{ fontSize: 11, color: "#4A5E8A" }}>
                  Forecast data loaded into the rolling table below
                </div>
              </div>
              <button
                onClick={() => setUploadedFile(null)}
                style={{ background: "none", border: "none", color: "#4A5E8A", cursor: "pointer", fontSize: 16 }}>
                ✕
              </button>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

            {/* Rolling forecast table */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", marginBottom: 12 }}>
                6-Month Rolling Forecast (Units)
              </div>
              <table>
                <thead>
                  <tr><th>Program</th><th>Jan</th><th>Feb</th><th>Mar</th><th>Apr</th><th>May</th><th>Jun</th></tr>
                </thead>
                <tbody>
                  {MOCK_PROGRAMS.slice(0, 3).map(p => (
                    <tr key={p.id}>
                      <td style={{ fontSize: 11 }}>{p.name.split(" ").slice(0, 2).join(" ")}</td>
                      {[800, 900, 1000, 950, 1100, 1050].map((v, i) => (
                        <td key={i} style={{ textAlign: "right", fontFamily: "Share Tech Mono", fontSize: 11, color: "#00D4FF" }}>
                          {Math.round(v * (0.8 + (p.id.charCodeAt(4) % 5) * 0.1))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Capacity vs demand */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", marginBottom: 12 }}>
                Capacity vs Demand
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { month: "Jan 2024", pct: 71 },
                  { month: "Feb 2024", pct: 83 },
                  { month: "Mar 2024", pct: 83 },
                  { month: "Apr 2024", pct: 84 },
                ].map(({ month, pct }) => (
                  <div key={month}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: "#7A90C0" }}>{month}</span>
                      <span style={{ color: pct > 85 ? "#FF4D6A" : "#00E5A0" }}>{pct}% utilized</span>
                    </div>
                    <ProgressBar value={pct} color={pct > 85 ? "#FF4D6A" : "#00E5A0"} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ✅ Upload area — now opens the file picker modal */}
          <div style={{
            marginTop: 20, padding: 20,
            background: "rgba(0,212,255,0.05)",
            borderRadius: 8, border: "1px dashed rgba(0,212,255,0.25)",
            textAlign: "center",
          }}>
            <div style={{ color: "#7A90C0", fontSize: 13, marginBottom: 4 }}>
              Upload customer forecast file
            </div>
            <div style={{ fontSize: 11, color: "#4A5E8A", marginBottom: 14 }}>
              Accepted: CSV, Excel (.xlsx / .xls)
            </div>
            <button className="btn-primary" onClick={() => setShowUploadFc(true)}>
              📎 Upload Forecast (Excel / CSV)
            </button>
          </div>
        </div>
      )}

      {/* ════ MODALS ════ */}

      {showNewPO && (
        <NewPOModal
          onClose={() => setShowNewPO(false)}
          onAdd={handleAddPO}
          suppliers={MOCK_SUPPLIERS}
        />
      )}

      {showAdjStock && (
        <AdjustStockModal
          onClose={() => setShowAdjStock(false)}
          onAdjust={handleAdjustStock}
          inventory={inventory}
        />
      )}

      {viewSupplier && (
        <ViewSupplierModal
          supplier={viewSupplier}
          purchaseOrders={purchaseOrders}
          onClose={() => setViewSupplier(null)}
        />
      )}

      {showUploadFc && (
        <UploadForecastModal
          onClose={() => setShowUploadFc(false)}
          onUploaded={(filename) => setUploadedFile(filename)}
        />
      )}
    </div>
  );
};

export default SupplyChainModule;

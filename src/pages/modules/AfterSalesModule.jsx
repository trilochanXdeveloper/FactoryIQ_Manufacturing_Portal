// =============================================================
// src/pages/modules/AfterSalesModule.jsx
// After-Sales Service — RMA, Warranty, Spare Parts, EOL/LTB
// FIXED:
//   • + New Claim  (Warranty tab) → modal form, adds to claim list
//   • View         (Warranty tab) → full detail modal per claim
//   • + Order Parts (Spares tab)  → modal with cart, qty, confirmation
// =============================================================

import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { KPICard, SectionHeader, Modal } from "../../components/ui/UIComponents";
import StatusTag from "../../components/ui/StatusTag";
import { MOCK_RMAS } from "../../data/mockData";

const REPAIR_STEPS = ["Intake", "Triage", "Quote", "Approval", "Repair", "Test", "Shipped"];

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

// ── Spare parts catalog data ─────────────────────────────────
const SPARE_PARTS = [
  { id: "sp1", part: "SP-AX-MOSFET",  desc: "Main MOSFET Module",    program: "Alpha-X",          stock: 25,  price: 45.00,  lt: "3 days"  },
  { id: "sp2", part: "SP-BMS-MCU",    desc: "BMS Microcontroller",    program: "BMS Module",       stock: 8,   price: 28.50,  lt: "5 days"  },
  { id: "sp3", part: "SP-MC-DRIVER",  desc: "Gate Driver IC",         program: "Motor Controller", stock: 0,   price: 12.00,  lt: "14 days" },
  { id: "sp4", part: "SP-PI-CAP",     desc: "Film Capacitor 470uF",   program: "Power Inverter",   stock: 120, price: 8.75,   lt: "2 days"  },
];

// ── Initial warranty claims ──────────────────────────────────
const INITIAL_WARRANTY_CLAIMS = [
  { id: "WC-2024-001", product: "Alpha-X Drive Controller", customer: "TechCorp",      issue: "Output voltage out of spec", coverage: "Valid",    filed: "2024-01-05", amount: "$2,400", status: "Approved",     notes: "Unit returned for inspection. Confirmed faulty gate driver. Replacement unit shipped."    },
  { id: "WC-2024-002", product: "Motor Controller MC5",     customer: "RoboTech",       issue: "Housing crack",              coverage: "Excluded", filed: "2024-01-10", amount: "$890",   status: "Under Review", notes: "Physical damage — reviewing warranty clause 4.2 for exclusions."                         },
  { id: "WC-2023-045", product: "BMS Module v3",            customer: "AutoDrive Inc",  issue: "Communication failure",      coverage: "Valid",    filed: "2023-12-20", amount: "$1,200", status: "Approved",     notes: "CAN bus interface failure. PCBA replaced under warranty. Customer confirmed resolution."   },
];

// ════════════════════════════════════════════════════════════
// NEW WARRANTY CLAIM MODAL
// ════════════════════════════════════════════════════════════
const NewClaimModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({
    customer: "", product: "", serialNo: "", issue: "",
    coverage: "Valid", amount: "", notes: "",
  });
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.customer) e.customer = "Customer name is required";
    if (!form.product)  e.product  = "Product is required";
    if (!form.issue)    e.issue    = "Issue description is required";
    if (!form.amount)   e.amount   = "Claim amount is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSuccess(true);
    const today = new Date().toISOString().slice(0, 10);
    const seq   = String(Math.floor(Math.random() * 900) + 100);
    setTimeout(() => {
      onAdd({
        id:       `WC-${today.slice(0,7).replace("-","")}-${seq}`,
        product:  form.product,
        customer: form.customer,
        issue:    form.issue,
        coverage: form.coverage,
        filed:    today,
        amount:   `$${Number(form.amount).toLocaleString()}`,
        status:   "Under Review",
        notes:    form.notes || "Claim submitted. Awaiting review.",
      });
      onClose();
    }, 1200);
  };

  return (
    <Modal title="New Warranty Claim" onClose={onClose}>
      {success ? <SuccessScreen message="Claim Submitted!" /> : (
        <div style={{ display: "grid", gap: 14 }}>

          {/* Customer + Product */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Customer *" error={errors.customer}>
              <input placeholder="e.g. TechCorp" value={form.customer}
                onChange={e => set("customer", e.target.value)}
                style={{ borderColor: errors.customer ? "#FF4D6A" : undefined }} />
            </Field>
            <Field label="Product *" error={errors.product}>
              <select value={form.product} onChange={e => set("product", e.target.value)}
                style={{ borderColor: errors.product ? "#FF4D6A" : undefined }}>
                <option value="">— Select —</option>
                {["Alpha-X Drive Controller","BMS Module v3","Motor Controller MC5","Power Inverter Gen2"].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Serial No */}
          <Field label="Serial Number (optional)">
            <input placeholder="e.g. SN-AX-20240112-004" value={form.serialNo}
              onChange={e => set("serialNo", e.target.value)} />
          </Field>

          {/* Issue */}
          <Field label="Issue Description *" error={errors.issue}>
            <textarea rows={3} placeholder="Describe the fault or non-conformance…"
              value={form.issue} onChange={e => set("issue", e.target.value)}
              style={{ resize: "vertical", borderColor: errors.issue ? "#FF4D6A" : undefined }} />
          </Field>

          {/* Coverage + Amount */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Warranty Coverage">
              <select value={form.coverage} onChange={e => set("coverage", e.target.value)}>
                <option value="Valid">Valid</option>
                <option value="Excluded">Excluded</option>
                <option value="Pending Check">Pending Check</option>
              </select>
            </Field>
            <Field label="Claim Amount (USD) *" error={errors.amount}>
              <input type="number" min="0" placeholder="e.g. 1200"
                value={form.amount} onChange={e => set("amount", e.target.value)}
                style={{ borderColor: errors.amount ? "#FF4D6A" : undefined }} />
            </Field>
          </div>

          {/* Notes */}
          <Field label="Internal Notes (optional)">
            <textarea rows={2} placeholder="Initial assessment, relevant context…"
              value={form.notes} onChange={e => set("notes", e.target.value)}
              style={{ resize: "vertical" }} />
          </Field>

          {/* Info strip */}
          <div style={{
            background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.15)",
            borderRadius: 6, padding: "10px 14px", fontSize: 12, color: "#7A90C0",
          }}>
            📋 Claim created with status <strong style={{ color: "#FFB800" }}>Under Review</strong>. Filed date set to today.
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button className="btn-primary"   onClick={handleSubmit} style={{ flex: 1, padding: "11px" }}>
              ✚ Submit Claim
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
// VIEW WARRANTY CLAIM MODAL
// ════════════════════════════════════════════════════════════
const ViewClaimModal = ({ claim, onClose }) => {
  const coverageColor = claim.coverage === "Valid"    ? "#00E5A0"
    : claim.coverage === "Excluded"                   ? "#FF4D6A" : "#FFB800";
  const statusColor   = claim.status   === "Approved" ? "#00E5A0"
    : claim.status   === "Under Review"               ? "#FFB800" : "#FF4D6A";

  return (
    <Modal title="Warranty Claim Detail" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

        {/* Header */}
        <div style={{
          background: "#0A0E1A", borderRadius: 8, padding: "16px 20px",
          border: "1px solid #1E2D50",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#4A5E8A", marginBottom: 4 }}>
                {claim.id}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani" }}>
                {claim.product}
              </div>
              <div style={{ fontSize: 12, color: "#7A90C0", marginTop: 4 }}>
                {claim.customer} · Filed: {claim.filed}
              </div>
            </div>
            <div style={{
              fontSize: 22, fontWeight: 700, color: "#00E5A0",
              fontFamily: "Rajdhani", textAlign: "right",
            }}>
              {claim.amount}
              <div style={{ fontSize: 10, color: "#4A5E8A", fontFamily: "Exo 2", marginTop: 2 }}>
                Claim Value
              </div>
            </div>
          </div>
        </div>

        {/* Status strip */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[
            { label: "Claim Status", value: claim.status,   color: statusColor   },
            { label: "Coverage",     value: claim.coverage, color: coverageColor },
            { label: "Amount",       value: claim.amount,   color: "#00E5A0"     },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              background: "#0A0E1A", borderRadius: 8, padding: "14px 16px",
              border: "1px solid #1E2D50", textAlign: "center",
            }}>
              <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color, fontFamily: "Rajdhani" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Issue */}
        <div style={{
          background: "#0A0E1A", borderRadius: 8, padding: "14px 16px",
          border: "1px solid #1E2D50",
        }}>
          <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>
            Reported Issue
          </div>
          <div style={{ fontSize: 13, color: "#C0D0F0", lineHeight: 1.6 }}>{claim.issue}</div>
        </div>

        {/* Notes / resolution */}
        <div style={{
          background: "#0A0E1A", borderRadius: 8, padding: "14px 16px",
          border: "1px solid #1E2D50",
        }}>
          <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 6 }}>
            Notes / Resolution
          </div>
          <div style={{ fontSize: 13, color: "#C0D0F0", lineHeight: 1.6 }}>
            {claim.notes || "No additional notes."}
          </div>
        </div>

        {/* Coverage indicator */}
        <div style={{
          background: claim.coverage === "Valid"
            ? "rgba(0,229,160,0.06)" : claim.coverage === "Excluded"
            ? "rgba(255,77,106,0.06)" : "rgba(255,184,0,0.06)",
          border: `1px solid ${coverageColor}33`,
          borderRadius: 8, padding: "12px 16px", fontSize: 12, color: "#7A90C0",
        }}>
          {claim.coverage === "Valid"
            ? "✓ This claim falls within the standard warranty coverage period and terms."
            : claim.coverage === "Excluded"
            ? "✗ This claim has been assessed as excluded from warranty coverage. Physical damage and misuse are not covered."
            : "⏳ Coverage eligibility is currently being assessed against warranty terms."}
        </div>

        <button className="btn-secondary" onClick={onClose} style={{ padding: "11px" }}>Close</button>
      </div>
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// ORDER PARTS MODAL
// ════════════════════════════════════════════════════════════
const OrderPartsModal = ({ onClose }) => {
  const [cart,    setCart]    = useState({});  // { partId: qty }
  const [step,    setStep]    = useState("select");  // "select" | "review" | "success"
  const [address, setAddress] = useState({
    attn: "", company: "", line1: "", city: "", country: "United States",
  });
  const [addrErrors, setAddrErrors] = useState({});

  const togglePart = (id) => {
    setCart(prev => {
      if (prev[id]) { const n = { ...prev }; delete n[id]; return n; }
      return { ...prev, [id]: 1 };
    });
  };

  const setQty = (id, v) => {
    const q = Math.max(1, Number(v));
    setCart(prev => ({ ...prev, [id]: q }));
  };

  const cartItems  = SPARE_PARTS.filter(p => cart[p.id]);
  const totalItems = cartItems.reduce((s, p) => s + cart[p.id], 0);
  const totalPrice = cartItems.reduce((s, p) => s + cart[p.id] * p.price, 0);

  const validateAddr = () => {
    const e = {};
    if (!address.attn)    e.attn    = "Attention name is required";
    if (!address.company) e.company = "Company is required";
    if (!address.line1)   e.line1   = "Address is required";
    if (!address.city)    e.city    = "City is required";
    setAddrErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePlaceOrder = () => {
    if (!validateAddr()) return;
    setStep("success");
  };

  return (
    <Modal title="Order Spare Parts" onClose={onClose}>

      {/* ── Step: select parts ── */}
      {step === "select" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 12, color: "#7A90C0" }}>
            Select parts and quantities to order. Out-of-stock items show expected lead time.
          </div>

          {SPARE_PARTS.map(p => {
            const inCart    = !!cart[p.id];
            const outOfStock = p.stock === 0;
            return (
              <div key={p.id} style={{
                background: inCart ? "rgba(0,212,255,0.06)" : "#0A0E1A",
                border: `1px solid ${inCart ? "#00D4FF55" : "#1E2D50"}`,
                borderRadius: 8, padding: "14px 16px",
                transition: "all 0.15s",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  {/* Checkbox */}
                  <div
                    onClick={() => togglePart(p.id)}
                    style={{
                      width: 20, height: 20, borderRadius: 4, flexShrink: 0, cursor: "pointer",
                      background: inCart ? "#00D4FF" : "transparent",
                      border: `2px solid ${inCart ? "#00D4FF" : "#243560"}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                    {inCart && <span style={{ fontSize: 12, color: "#0A0E1A", fontWeight: 700 }}>✓</span>}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <span style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#00D4FF" }}>{p.part}</span>
                      {outOfStock && <span className="tag" style={{ background: "#FF4D6A22", color: "#FF4D6A", border: "1px solid #FF4D6A44", fontSize: 9 }}>OUT OF STOCK</span>}
                    </div>
                    <div style={{ fontSize: 12, color: "#C0D0F0", marginTop: 2 }}>{p.desc}</div>
                    <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 2 }}>
                      {p.program} · Lead time: {p.lt} · In stock: {p.stock}
                    </div>
                  </div>

                  {/* Price */}
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#00E5A0", fontFamily: "Rajdhani" }}>
                      ${p.price.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 10, color: "#4A5E8A" }}>per unit</div>
                  </div>

                  {/* Qty spinner (only when in cart) */}
                  {inCart && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <button onClick={() => setQty(p.id, cart[p.id] - 1)}
                        style={{ width: 26, height: 26, background: "#1E2D50", border: "1px solid #243560", borderRadius: 4, color: "#E8F0FF", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        −
                      </button>
                      <input
                        type="number" min="1" value={cart[p.id]}
                        onChange={e => setQty(p.id, e.target.value)}
                        style={{ width: 44, textAlign: "center", padding: "4px", fontSize: 13 }}
                      />
                      <button onClick={() => setQty(p.id, cart[p.id] + 1)}
                        style={{ width: 26, height: 26, background: "#1E2D50", border: "1px solid #243560", borderRadius: 4, color: "#E8F0FF", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Cart summary */}
          {cartItems.length > 0 && (
            <div style={{
              background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.2)",
              borderRadius: 8, padding: "12px 16px",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div style={{ fontSize: 13, color: "#7A90C0" }}>
                {cartItems.length} item type{cartItems.length > 1 ? "s" : ""} · {totalItems} units
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#00E5A0", fontFamily: "Rajdhani" }}>
                Total: ${totalPrice.toFixed(2)}
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button
              className="btn-primary"
              onClick={() => setStep("review")}
              disabled={cartItems.length === 0}
              style={{ flex: 1, padding: "11px", opacity: cartItems.length === 0 ? 0.4 : 1 }}>
              Review Order ({cartItems.length})
            </button>
            <button className="btn-secondary" onClick={onClose} style={{ padding: "11px 20px" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Step: review + shipping ── */}
      {step === "review" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Order summary */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", marginBottom: 10, fontFamily: "Rajdhani" }}>
              Order Summary
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {cartItems.map(p => (
                <div key={p.id} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 14px", background: "#0A0E1A",
                  borderRadius: 8, border: "1px solid #1E2D50",
                }}>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#00D4FF" }}>{p.part}</span>
                  <span style={{ flex: 1, fontSize: 12, color: "#C0D0F0" }}>{p.desc}</span>
                  <span style={{ fontSize: 12, color: "#7A90C0" }}>× {cart[p.id]}</span>
                  <span style={{ fontFamily: "Share Tech Mono", fontSize: 13, color: "#00E5A0" }}>
                    ${(cart[p.id] * p.price).toFixed(2)}
                  </span>
                </div>
              ))}
              <div style={{
                display: "flex", justifyContent: "flex-end",
                padding: "10px 14px", borderTop: "1px solid #1E2D50", marginTop: 4,
              }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: "#00E5A0", fontFamily: "Rajdhani" }}>
                  Total: ${totalPrice.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping address */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#E8F0FF", marginBottom: 10, fontFamily: "Rajdhani" }}>
              Shipping Address
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Attention (Name) *" error={addrErrors.attn}>
                  <input placeholder="e.g. John Smith" value={address.attn}
                    onChange={e => setAddress(a => ({ ...a, attn: e.target.value }))}
                    style={{ borderColor: addrErrors.attn ? "#FF4D6A" : undefined }} />
                </Field>
                <Field label="Company *" error={addrErrors.company}>
                  <input placeholder="e.g. TechCorp" value={address.company}
                    onChange={e => setAddress(a => ({ ...a, company: e.target.value }))}
                    style={{ borderColor: addrErrors.company ? "#FF4D6A" : undefined }} />
                </Field>
              </div>
              <Field label="Address Line 1 *" error={addrErrors.line1}>
                <input placeholder="Street address" value={address.line1}
                  onChange={e => setAddress(a => ({ ...a, line1: e.target.value }))}
                  style={{ borderColor: addrErrors.line1 ? "#FF4D6A" : undefined }} />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="City / State / ZIP *" error={addrErrors.city}>
                  <input placeholder="e.g. San Jose, CA 95101" value={address.city}
                    onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                    style={{ borderColor: addrErrors.city ? "#FF4D6A" : undefined }} />
                </Field>
                <Field label="Country">
                  <select value={address.country}
                    onChange={e => setAddress(a => ({ ...a, country: e.target.value }))}>
                    {["United States","United Kingdom","Germany","Japan","China","India","Mexico","Canada","Australia"].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-secondary" onClick={() => setStep("select")} style={{ padding: "11px 20px" }}>
              ← Back
            </button>
            <button className="btn-primary" onClick={handlePlaceOrder} style={{ flex: 1, padding: "11px" }}>
              Place Order · ${totalPrice.toFixed(2)}
            </button>
          </div>
        </div>
      )}

      {/* ── Step: success ── */}
      {step === "success" && (
        <div style={{ textAlign: "center", padding: "28px 0" }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%",
            background: "rgba(0,229,160,0.15)", border: "2px solid #00E5A0",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
          }}>
            <span style={{ fontSize: 24, color: "#00E5A0" }}>✓</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#00E5A0", fontFamily: "Rajdhani", marginBottom: 8 }}>
            Order Placed!
          </div>
          <div style={{ fontSize: 12, color: "#7A90C0", marginBottom: 20, lineHeight: 1.7 }}>
            Your order for <strong style={{ color: "#C0D0F0" }}>{totalItems} unit{totalItems > 1 ? "s" : ""}</strong> ({cartItems.length} part type{cartItems.length > 1 ? "s" : ""})<br />
            totalling <strong style={{ color: "#00E5A0" }}>${totalPrice.toFixed(2)}</strong> has been submitted.<br />
            A confirmation will be sent to your registered email.
          </div>
          <div style={{
            background: "#0A0E1A", borderRadius: 8, padding: "12px 20px",
            border: "1px solid #1E2D50", display: "inline-block", marginBottom: 20,
          }}>
            <div style={{ fontSize: 10, color: "#4A5E8A", textTransform: "uppercase", marginBottom: 4 }}>Order Reference</div>
            <div style={{ fontFamily: "Share Tech Mono", fontSize: 14, color: "#00D4FF" }}>
              ORD-{new Date().toISOString().slice(0,10).replace(/-/g,"")}-{String(Math.floor(Math.random()*9000)+1000)}
            </div>
          </div>
          <div>
            <button className="btn-secondary" onClick={onClose} style={{ padding: "10px 32px" }}>Close</button>
          </div>
        </div>
      )}
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// MAIN MODULE
// ════════════════════════════════════════════════════════════
const AfterSalesModule = () => {
  const { toast } = useApp();
  const [tab,         setTab]        = useState("rma");
  const [showRMA,     setShowRMA]    = useState(false);
  const [showNewClaim,setShowNewClaim]= useState(false);
  const [viewClaim,   setViewClaim]  = useState(null);
  const [showOrder,   setShowOrder]  = useState(false);
  const [claims,      setClaims]     = useState(INITIAL_WARRANTY_CLAIMS);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionHeader title="After-Sales Service" subtitle="RMA, Repair, Warranty, Spare Parts, EOL Management" />

      {/* ── KPIs ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        <KPICard label="Open RMAs"       value={MOCK_RMAS.length}                                 color="#FF4D6A" />
        <KPICard label="In Repair"       value={MOCK_RMAS.filter(r => r.status === "In Repair").length} color="#FFB800" />
        <KPICard label="Warranty Claims" value={claims.length}                                    color="#8B5CF6" />
        <KPICard label="Avg TAT"         value="8.2d" sub="Target: 10d"                           color="#00E5A0" />
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 8 }}>
        {[["rma","RMA Intake"],["warranty","Warranty"],["spares","Spare Parts"],["eol","EOL / LTB"]].map(([k, v]) => (
          <button key={k} onClick={() => setTab(k)}
            className={tab === k ? "btn-primary" : "btn-secondary"}
            style={{ padding: "8px 14px" }}>
            {v}
          </button>
        ))}
      </div>

      {/* ─── RMA ─── */}
      {tab === "rma" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="btn-primary" onClick={() => setShowRMA(true)}>+ Submit RMA</button>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table>
              <thead>
                <tr><th>RMA ID</th><th>Customer</th><th>Product</th><th>Serial No</th><th>Issue</th><th>Triage</th><th>Received</th><th>ETA</th><th>Status</th></tr>
              </thead>
              <tbody>
                {MOCK_RMAS.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 12 }}>{r.id}</td>
                    <td>{r.customer}</td>
                    <td style={{ fontSize: 12 }}>{r.product}</td>
                    <td style={{ fontFamily: "Share Tech Mono", fontSize: 11, color: "#7A90C0" }}>{r.serialNo}</td>
                    <td style={{ fontSize: 12, color: "#C0D0F0" }}>{r.issue}</td>
                    <td style={{ fontSize: 12, color: "#FFB800" }}>{r.triage}</td>
                    <td style={{ color: "#7A90C0", fontSize: 12 }}>{r.received}</td>
                    <td style={{ color: "#7A90C0", fontSize: 12 }}>{r.eta}</td>
                    <td><StatusTag status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Repair stepper */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#E8F0FF", fontFamily: "Rajdhani", marginBottom: 16 }}>
              Repair Workflow: RMA-2024-0115
            </div>
            <div style={{ display: "flex" }}>
              {REPAIR_STEPS.map((step, i) => {
                const done = i < 3;
                return (
                  <div key={i} style={{ flex: 1, position: "relative", textAlign: "center" }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: done ? "#00E5A0" : "#1E2D50",
                      border: `2px solid ${done ? "#00E5A0" : "#243560"}`,
                      margin: "0 auto 8px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      position: "relative", zIndex: 1,
                    }}>
                      {done && <span style={{ fontSize: 12, color: "#0A0E1A" }}>✓</span>}
                    </div>
                    {i < REPAIR_STEPS.length - 1 && (
                      <div style={{
                        position: "absolute", top: 14, left: "50%", width: "100%",
                        height: 2, background: done ? "#00E5A0" : "#1E2D50", zIndex: 0,
                      }} />
                    )}
                    <div style={{ fontSize: 10, color: done ? "#00E5A0" : "#4A5E8A" }}>{step}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─── Warranty ─── */}
      {tab === "warranty" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title={`Warranty Claims (${claims.length})`}
            action={
              <button className="btn-primary" onClick={() => setShowNewClaim(true)}>
                + New Claim
              </button>
            }
          />
          <div style={{ display: "grid", gap: 12 }}>
            {claims.map(w => (
              <div key={w.id} style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "14px 16px", background: "#0A0E1A", borderRadius: 8,
                border: "1px solid #1E2D50",
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF" }}>
                    {w.id} — {w.product}
                  </div>
                  <div style={{ fontSize: 12, color: "#7A90C0" }}>{w.customer} · {w.issue}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "#4A5E8A", marginBottom: 4 }}>Coverage</div>
                  <StatusTag status={w.coverage === "Valid" ? "Active" : w.coverage === "Excluded" ? "Red" : "Pending"} />
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#00E5A0", fontFamily: "Rajdhani" }}>
                    {w.amount}
                  </div>
                  <div style={{ fontSize: 11, color: "#4A5E8A" }}>Filed: {w.filed}</div>
                </div>
                <StatusTag status={w.status} />
                {/* ✅ VIEW — opens detail modal */}
                <button
                  className="btn-secondary"
                  style={{ padding: "5px 16px", fontSize: 11 }}
                  onClick={() => setViewClaim(w)}>
                  View
                </button>
              </div>
            ))}

            {claims.length === 0 && (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#4A5E8A", fontSize: 13 }}>
                No warranty claims. Click <strong>+ New Claim</strong> to add one.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Spare Parts ─── */}
      {tab === "spares" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader
            title="Spare Parts Catalog"
            subtitle="Stock, availability, ordering"
            action={
              <button className="btn-primary" onClick={() => setShowOrder(true)}>
                + Order Parts
              </button>
            }
          />
          <table>
            <thead>
              <tr><th>Part No</th><th>Description</th><th>Program</th><th>Stock</th><th>Price</th><th>Lead Time</th><th>Status</th></tr>
            </thead>
            <tbody>
              {SPARE_PARTS.map(p => (
                <tr key={p.id}>
                  <td style={{ fontFamily: "Share Tech Mono", color: "#00D4FF", fontSize: 11 }}>{p.part}</td>
                  <td style={{ fontSize: 12 }}>{p.desc}</td>
                  <td style={{ color: "#7A90C0", fontSize: 12 }}>{p.program}</td>
                  <td style={{ fontWeight: 700, color: p.stock === 0 ? "#FF4D6A" : p.stock < 10 ? "#FFB800" : "#00E5A0" }}>
                    {p.stock}
                  </td>
                  <td style={{ fontFamily: "Share Tech Mono", color: "#00E5A0", fontSize: 12 }}>
                    ${p.price.toFixed(2)}
                  </td>
                  <td>{p.lt}</td>
                  <td><StatusTag status={p.stock === 0 ? "Red" : p.stock < 10 ? "Low" : "OK"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ─── EOL / LTB ─── */}
      {tab === "eol" && (
        <div className="card" style={{ padding: 20 }}>
          <SectionHeader title="EOL / Last-Time Buy Programs" />
          <div style={{ display: "grid", gap: 12 }}>
            {[
              { product: "Power Inverter Gen1", customer: "EnergyPlus", stage: "EOL Announced", ltbDate: "2024-06-30", consignment: "Available",   redesign: "Gen2 Ready" },
              { product: "Motor Driver MD-2",   customer: "RoboTech",   stage: "NRND",          ltbDate: "2025-01-01", consignment: "Warehouse B", redesign: "In Progress" },
            ].map((e, i) => (
              <div key={i} style={{
                padding: 16, background: "#0A0E1A", borderRadius: 8,
                display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr",
                gap: 16, alignItems: "center", border: "1px solid #1E2D50",
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#E8F0FF" }}>{e.product}</div>
                  <div style={{ fontSize: 12, color: "#7A90C0" }}>{e.customer}</div>
                </div>
                <StatusTag status={e.stage} />
                <div>
                  <div style={{ fontSize: 10, color: "#4A5E8A" }}>LTB Date</div>
                  <div style={{ fontSize: 12, color: "#FFB800" }}>{e.ltbDate}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: "#4A5E8A" }}>Consignment</div>
                  <div style={{ fontSize: 12, color: "#C0D0F0" }}>{e.consignment}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: "#4A5E8A" }}>Redesign</div>
                  <StatusTag status={e.redesign === "Gen2 Ready" ? "Active" : "In Progress"} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ════ MODALS ════ */}

      {/* Submit RMA */}
      {showRMA && (
        <Modal title="Submit RMA Request" onClose={() => setShowRMA(false)}>
          <div style={{ display: "grid", gap: 14 }}>
            <Field label="Product"><input placeholder="Product name" /></Field>
            <Field label="Serial Number"><input placeholder="SN-XXXX" /></Field>
            <Field label="Issue Description"><textarea rows={3} placeholder="Describe the fault…" /></Field>
            <Field label="Return Reason">
              <select><option>Defective</option><option>Wrong Item</option><option>Warranty Claim</option></select>
            </Field>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button className="btn-primary"   onClick={() => setShowRMA(false)} style={{ flex: 1 }}>Submit RMA</button>
              <button className="btn-secondary" onClick={() => setShowRMA(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {/* New Warranty Claim */}
      {showNewClaim && (
        <NewClaimModal
          onClose={() => setShowNewClaim(false)}
          onAdd={(c) => { setClaims(prev => [c, ...prev]); toast.success(`Warranty claim ${c.id} submitted`); }}
        />
      )}

      {/* View Warranty Claim */}
      {viewClaim && (
        <ViewClaimModal
          claim={viewClaim}
          onClose={() => setViewClaim(null)}
        />
      )}

      {/* Order Parts */}
      {showOrder && (
        <OrderPartsModal onClose={() => setShowOrder(false)} />
      )}
    </div>
  );
};

export default AfterSalesModule;

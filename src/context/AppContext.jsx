// =============================================================
// src/context/AppContext.jsx
// Global app state: toasts, notifications, persistent module state
// Provides: useApp() hook consumed by any component
// =============================================================

import { createContext, useContext, useState, useCallback, useRef } from "react";
import {
  MOCK_PROGRAMS, MOCK_WORK_ORDERS, MOCK_NCRS, MOCK_CERTIFICATIONS,
  MOCK_PURCHASE_ORDERS, MOCK_INVENTORY, MOCK_SUPPLIERS,
  MOCK_SHIPMENTS, MOCK_RMAS, MOCK_DOCUMENTS,
} from "../data/mockData";

// ── Toast helpers ────────────────────────────────────────────
let _toastId = 0;

export const AppContext = createContext(null);
export const useApp    = () => useContext(AppContext);

export const AppProvider = ({ children }) => {

  // ── Toasts ─────────────────────────────────────────────────
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    clearTimeout(timers.current[id]);
  }, []);

  const addToast = useCallback((message, type = "success", duration = 3500) => {
    const id = ++_toastId;
    setToasts(prev => [...prev.slice(-4), { id, message, type }]); // max 5 stacked
    timers.current[id] = setTimeout(() => removeToast(id), duration);
    return id;
  }, [removeToast]);

  const toast = {
    success: (msg, dur) => addToast(msg, "success", dur),
    error:   (msg, dur) => addToast(msg, "error",   dur),
    warning: (msg, dur) => addToast(msg, "warning", dur),
    info:    (msg, dur) => addToast(msg, "info",    dur),
  };

  // ── Notification centre ─────────────────────────────────────
  const [notifications, setNotifications] = useState([
    { id: 1, type: "warning", text: "IPC-A-610 certification expires in 15 days", time: "2h ago",  read: false, module: "quality"    },
    { id: 2, type: "alert",   text: "NCR-2024-0042: Awaiting containment approval",time: "4h ago",  read: false, module: "quality"    },
    { id: 3, type: "info",    text: "PO-2024-0802 shipped — ETA Jan 22",           time: "5h ago",  read: false, module: "supply"     },
    { id: 4, type: "success", text: "WO-2024-003 completed with 99.1% yield",      time: "1d ago",  read: true,  module: "production" },
  ]);

  const unreadCount      = notifications.filter(n => !n.read).length;
  const markAllRead      = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const dismissNotif     = (id) => setNotifications(prev => prev.filter(n => n.id !== id));
  const addNotification  = (notif) => setNotifications(prev => [
    { id: Date.now(), read: false, time: "just now", ...notif }, ...prev,
  ]);

  // ── Persistent module state ─────────────────────────────────
  // Each module reads from here instead of local useState,
  // so navigating away and back preserves data.
  const [moduleState, setModuleState] = useState({
    // Production
    workOrders:     MOCK_WORK_ORDERS,
    // Quality
    certifications: MOCK_CERTIFICATIONS,
    audits: [
      { id: "AUD-2024-001", type: "Internal",    scope: "SMT Process Audit",     date: "2024-01-18", auditor: "Sarah Kim",   status: "Scheduled", findings: 0, program: "Alpha-X Drive Controller", standard: "",              notes: "Focus on stencil maintenance." },
      { id: "AUD-2024-002", type: "Customer",    scope: "PPAP Readiness Review", date: "2024-01-22", auditor: "TechCorp QE", status: "Scheduled", findings: 0, program: "Alpha-X Drive Controller", standard: "IATF 16949",    notes: "Customer reviews PPAP sections 1–10." },
      { id: "AUD-2023-012", type: "Third-Party", scope: "ISO 9001 Surveillance", date: "2023-12-10", auditor: "DNV GL",      status: "Closed",    findings: 3, program: "",                         standard: "ISO 9001:2015", notes: "3 minor findings, all with CAPA plans." },
      { id: "AUD-2023-011", type: "Internal",    scope: "Calibration Lab Audit", date: "2023-11-15", auditor: "Alice Chen",  status: "Closed",    findings: 1, program: "",                         standard: "",              notes: "One finding on calibration record format." },
    ],
    // Supply Chain
    purchaseOrders: MOCK_PURCHASE_ORDERS,
    inventory:      MOCK_INVENTORY,
    // After-Sales
    warrantyClaims: [
      { id: "WC-2024-001", product: "Alpha-X Drive Controller", customer: "TechCorp",     issue: "Output voltage out of spec", coverage: "Valid",    filed: "2024-01-05", amount: "$2,400", status: "Approved",     notes: "Unit returned. Replacement shipped." },
      { id: "WC-2024-002", product: "Motor Controller MC5",     customer: "RoboTech",     issue: "Housing crack",              coverage: "Excluded", filed: "2024-01-10", amount: "$890",   status: "Under Review", notes: "Physical damage — reviewing exclusions." },
      { id: "WC-2023-045", product: "BMS Module v3",            customer: "AutoDrive Inc",issue: "Communication failure",      coverage: "Valid",    filed: "2023-12-20", amount: "$1,200", status: "Approved",     notes: "PCBA replaced. Customer confirmed resolution." },
    ],
    // Documents
    documents: MOCK_DOCUMENTS,
    // Analytics saved reports
    savedReports: [
      { name: "Weekly OTD Report",        type: "PDF",   schedule: "Every Monday", last: "Jan 15" },
      { name: "Monthly Quality Summary",   type: "Excel", schedule: "1st of month", last: "Jan 01" },
      { name: "Program Status Dashboard",  type: "PDF",   schedule: "Manual",       last: "Jan 14" },
      { name: "Inventory Alert Report",    type: "CSV",   schedule: "Daily",        last: "Today"  },
    ],
  });

  // Generic updater: setModule("workOrders", fn) or setModule("workOrders", newArray)
  const setModule = useCallback((key, valueOrFn) => {
    setModuleState(prev => ({
      ...prev,
      [key]: typeof valueOrFn === "function" ? valueOrFn(prev[key]) : valueOrFn,
    }));
  }, []);

  // ── Search index ────────────────────────────────────────────
  // Flat searchable items across the whole app
  const buildSearchIndex = () => [
    ...MOCK_PROGRAMS.map(p => ({
      id: p.id, label: p.name, sub: `Program · ${p.customer} · ${p.phase}`,
      module: "programs", icon: "📋",
    })),
    ...moduleState.workOrders.map(w => ({
      id: w.id, label: w.id, sub: `Work Order · ${w.program} · ${w.status}`,
      module: "production", icon: "⚙️",
    })),
    ...MOCK_NCR_SEARCH.map(n => ({
      id: n.id, label: n.id, sub: `NCR · ${n.program} · ${n.description.slice(0, 45)}`,
      module: "quality", icon: "⚠️",
    })),
    ...moduleState.purchaseOrders.map(po => ({
      id: po.id, label: po.id, sub: `Purchase Order · ${po.supplier} · ${po.status}`,
      module: "supply", icon: "📦",
    })),
    ...MOCK_SUPPLIERS.map(s => ({
      id: s.id, label: s.name, sub: `Supplier · ${s.category} · Score: ${s.score}`,
      module: "supply", icon: "🏭",
    })),
    ...moduleState.documents.map(d => ({
      id: d.id, label: d.title, sub: `Document · ${d.type} · ${d.program}`,
      module: "docs", icon: "📄",
    })),
    ...MOCK_RMAS.map(r => ({
      id: r.id, label: r.id, sub: `RMA · ${r.customer} · ${r.product}`,
      module: "aftersales", icon: "🔧",
    })),
    // Quick nav items
    { id: "nav-dashboard",  label: "Dashboard",          sub: "Navigate → Dashboard",          module: "dashboard",  icon: "🏠" },
    { id: "nav-analytics",  label: "Analytics",           sub: "Navigate → Analytics",          module: "analytics",  icon: "📊" },
    { id: "nav-quality",    label: "Quality Management",  sub: "Navigate → Quality",            module: "quality",    icon: "✅" },
    { id: "nav-production", label: "Production",          sub: "Navigate → Production",         module: "production", icon: "🏭" },
  ];

  return (
    <AppContext.Provider value={{
      // Toasts
      toast, toasts, removeToast,
      // Notifications
      notifications, unreadCount, markAllRead, dismissNotif, addNotification,
      // Module state
      moduleState, setModule,
      // Search
      buildSearchIndex,
    }}>
      {children}
    </AppContext.Provider>
  );
};

// Needed inside buildSearchIndex — exported separately to avoid circular
export const MOCK_NCR_SEARCH = [
  { id: "NCR-2024-0042", program: "Alpha-X Drive Controller", description: "Solder bridge on J3 connector"       },
  { id: "NCR-2024-0041", program: "BMS Module v3",            description: "Component misalignment on C12"       },
  { id: "NCR-2024-0040", program: "Motor Controller MC5",     description: "Functional test fail - voltage spike" },
  { id: "NCR-2024-0039", program: "Thermal Management Unit",  description: "Cosmetic scratch on housing"         },
];

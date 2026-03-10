// =============================================================
// src/components/layout/MainApp.jsx
// Authenticated app shell — sidebar + topbar + page router
// Now provides: Cmd+K palette, toasts, persistent module state
// =============================================================

import { useState, useEffect } from "react";
import Sidebar  from "./Sidebar";
import TopBar   from "./TopBar";
import ToastContainer  from "../ui/ToastContainer";
import CommandPalette  from "../ui/CommandPalette";
import { useApp } from "../../context/AppContext";

import Dashboard        from "../../pages/modules/Dashboard";
import ProgramsModule   from "../../pages/modules/ProgramsModule";
import ProductionModule from "../../pages/modules/ProductionModule";
import QualityModule    from "../../pages/modules/QualityModule";
import SupplyChainModule from "../../pages/modules/SupplyChainModule";
import AfterSalesModule from "../../pages/modules/AfterSalesModule";
import DocsModule       from "../../pages/modules/DocsModule";
import AnalyticsModule  from "../../pages/modules/AnalyticsModule";

const PAGE_MAP = {
  dashboard:  Dashboard,
  programs:   ProgramsModule,
  production: ProductionModule,
  quality:    QualityModule,
  supply:     SupplyChainModule,
  aftersales: AfterSalesModule,
  docs:       DocsModule,
  analytics:  AnalyticsModule,
};

const MainApp = ({ user, onLogout }) => {
  const { toast } = useApp();
  const [page,        setPage]       = useState("dashboard");
  const [collapsed,   setCollapsed]  = useState(false);
  const [showPalette, setShowPalette]= useState(false);

  // Cmd+K / Ctrl+K global shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowPalette(v => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleNavigate = (module) => {
    setPage(module);
    setShowPalette(false);
  };

  const handleLogout = () => {
    toast.info(`Goodbye, ${user.name.split(" ")[0]}! Signing out…`, 2000);
    setTimeout(onLogout, 800);
  };

  const PageComponent = PAGE_MAP[page] || Dashboard;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0A0E1A" }}>

      {/* ── Sidebar ── */}
      <Sidebar
        user={user}
        page={page}
        onNavigate={handleNavigate}
        collapsed={collapsed}
        onLogout={handleLogout}
      />

      {/* ── Main area ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        <TopBar
          user={user}
          page={page}
          onToggleSidebar={() => setCollapsed(c => !c)}
          onOpenSearch={() => setShowPalette(true)}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />

        {/* Page content */}
        <div style={{ flex: 1, padding: 24, overflowY: "auto" }} className="grid-bg">
          <PageComponent user={user} />
        </div>
      </div>

      {/* ── Global overlays ── */}
      <ToastContainer />

      {showPalette && (
        <CommandPalette
          onNavigate={handleNavigate}
          onClose={() => setShowPalette(false)}
        />
      )}
    </div>
  );
};

export default MainApp;

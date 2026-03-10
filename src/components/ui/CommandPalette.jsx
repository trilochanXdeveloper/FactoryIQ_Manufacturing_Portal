// =============================================================
// src/components/ui/CommandPalette.jsx
// Global Cmd+K search palette — searches programs, WOs, NCRs,
// POs, suppliers, docs, RMAs, and quick-nav shortcuts
// =============================================================

import { useState, useEffect, useRef } from "react";
import { useApp } from "../../context/AppContext";

const MODULE_LABELS = {
  dashboard:  "Dashboard",
  programs:   "Programs",
  production: "Production",
  quality:    "Quality",
  supply:     "Supply Chain",
  aftersales: "After-Sales",
  docs:       "Documents",
  analytics:  "Analytics",
};

const CommandPalette = ({ onNavigate, onClose }) => {
  const { buildSearchIndex } = useApp();
  const [query,   setQuery]   = useState("");
  const [results, setResults] = useState([]);
  const [selected,setSelected]= useState(0);
  const inputRef  = useRef(null);
  const listRef   = useRef(null);

  const index = buildSearchIndex();

  // Focus input on mount
  useEffect(() => { inputRef.current?.focus(); }, []);

  // Filter on query change
  useEffect(() => {
    if (!query.trim()) {
      // Default: show quick-nav shortcuts
      setResults(index.filter(i => i.id.startsWith("nav-")));
      setSelected(0);
      return;
    }
    const q = query.toLowerCase();
    const hits = index.filter(item =>
      item.label.toLowerCase().includes(q) ||
      item.sub.toLowerCase().includes(q)
    ).slice(0, 12);
    setResults(hits);
    setSelected(0);
  }, [query]);

  // Keyboard nav
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected(s => Math.min(s + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected(s => Math.max(s - 1, 0));
      } else if (e.key === "Enter") {
        if (results[selected]) handleSelect(results[selected]);
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [results, selected]);

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.children[selected];
    el?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const handleSelect = (item) => {
    onNavigate(item.module);
    onClose();
  };

  // Group results by module
  const grouped = results.reduce((acc, item) => {
    const g = item.id.startsWith("nav-") ? "Quick Navigation" : MODULE_LABELS[item.module] || item.module;
    if (!acc[g]) acc[g] = [];
    acc[g].push(item);
    return acc;
  }, {});

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
          zIndex: 9000, backdropFilter: "blur(2px)",
        }}
      />

      {/* Palette */}
      <div style={{
        position: "fixed", top: "15%", left: "50%", transform: "translateX(-50%)",
        width: 580, maxWidth: "calc(100vw - 32px)",
        zIndex: 9001,
        background: "#0F1628",
        border: "1px solid rgba(0,212,255,0.25)",
        borderRadius: 12,
        boxShadow: "0 24px 60px rgba(0,0,0,0.7), 0 0 40px rgba(0,212,255,0.08)",
        overflow: "hidden",
      }}>

        {/* Search input */}
        <div style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "14px 18px",
          borderBottom: "1px solid #1E2D50",
        }}>
          <span style={{ fontSize: 16, color: "#4A5E8A" }}>⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search programs, WOs, docs, suppliers…"
            style={{
              flex: 1, background: "none", border: "none", outline: "none",
              fontSize: 15, color: "#E8F0FF",
            }}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              style={{ background: "none", border: "none", color: "#4A5E8A", cursor: "pointer", fontSize: 16 }}>
              ×
            </button>
          )}
          <kbd style={{
            fontSize: 10, color: "#4A5E8A", border: "1px solid #243560",
            borderRadius: 4, padding: "2px 6px", fontFamily: "Share Tech Mono",
          }}>
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: 380, overflowY: "auto" }}>
          {results.length === 0 && query ? (
            <div style={{ padding: "32px", textAlign: "center", color: "#4A5E8A", fontSize: 13 }}>
              No results for <strong style={{ color: "#7A90C0" }}>"{query}"</strong>
            </div>
          ) : (
            Object.entries(grouped).map(([group, items]) => (
              <div key={group}>
                {/* Group header */}
                <div style={{
                  fontSize: 10, color: "#4A5E8A", textTransform: "uppercase",
                  letterSpacing: "0.8px", padding: "10px 18px 6px",
                  fontFamily: "Share Tech Mono",
                }}>
                  {group}
                </div>

                {items.map((item) => {
                  const globalIdx = results.indexOf(item);
                  const isActive  = globalIdx === selected;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelected(globalIdx)}
                      style={{
                        display: "flex", alignItems: "center", gap: 12,
                        padding: "10px 18px", cursor: "pointer",
                        background: isActive ? "rgba(0,212,255,0.08)" : "transparent",
                        borderLeft: `2px solid ${isActive ? "#00D4FF" : "transparent"}`,
                        transition: "all 0.1s",
                      }}>
                      {/* Icon */}
                      <span style={{ fontSize: 16, flexShrink: 0, width: 24, textAlign: "center" }}>
                        {item.icon}
                      </span>
                      {/* Label + sub */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: 13, color: isActive ? "#E8F0FF" : "#C0D0F0",
                          fontWeight: isActive ? 600 : 400,
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        }}>
                          {item.label}
                        </div>
                        <div style={{ fontSize: 11, color: "#4A5E8A", marginTop: 2 }}>
                          {item.sub}
                        </div>
                      </div>
                      {/* Module badge */}
                      <span style={{
                        fontSize: 10, padding: "2px 8px", borderRadius: 10, flexShrink: 0,
                        background: "rgba(0,212,255,0.1)",
                        border: "1px solid rgba(0,212,255,0.2)",
                        color: "#00D4FF",
                      }}>
                        {MODULE_LABELS[item.module] || item.module}
                      </span>
                      {/* Enter hint on selected */}
                      {isActive && (
                        <kbd style={{
                          fontSize: 10, color: "#4A5E8A", border: "1px solid #243560",
                          borderRadius: 4, padding: "2px 6px", fontFamily: "Share Tech Mono",
                          flexShrink: 0,
                        }}>
                          ↵
                        </kbd>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer hints */}
        <div style={{
          display: "flex", gap: 16, padding: "10px 18px",
          borderTop: "1px solid #1E2D50",
          fontSize: 11, color: "#4A5E8A",
        }}>
          {[["↑↓", "Navigate"], ["↵", "Open"], ["Esc", "Close"]].map(([key, label]) => (
            <span key={key}>
              <kbd style={{ fontSize: 10, border: "1px solid #243560", borderRadius: 3, padding: "1px 5px", fontFamily: "Share Tech Mono", marginRight: 4 }}>
                {key}
              </kbd>
              {label}
            </span>
          ))}
          <span style={{ marginLeft: "auto" }}>
            {results.length} result{results.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </>
  );
};

export default CommandPalette;

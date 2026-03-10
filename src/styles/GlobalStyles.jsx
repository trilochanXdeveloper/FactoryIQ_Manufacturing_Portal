// =============================================================
// src/styles/GlobalStyles.jsx
// Global CSS injected via a React component using a <style> tag
// =============================================================

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&family=Exo+2:wght@300;400;500;600;700&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: #0A0E1A;
      color: #E8F0FF;
      font-family: 'Exo 2', sans-serif;
      overflow-x: hidden;
    }

    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-track { background: #0A0E1A; }
    ::-webkit-scrollbar-thumb { background: #1E2D50; border-radius: 2px; }
    ::-webkit-scrollbar-thumb:hover { background: #00D4FF; }

    .grid-bg {
      background-image:
        linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px);
      background-size: 40px 40px;
    }

    @keyframes pulse-border {
      0%, 100% { border-color: rgba(0,212,255,0.3); }
      50%       { border-color: rgba(0,212,255,0.8); }
    }

    @keyframes scan {
      0%   { transform: translateY(-100%); }
      100% { transform: translateY(200vh); }
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    @keyframes glow-pulse {
      0%, 100% { box-shadow: 0 0 10px rgba(0,212,255,0.3); }
      50%       { box-shadow: 0 0 25px rgba(0,212,255,0.6), 0 0 50px rgba(0,212,255,0.2); }
    }

    @keyframes blink {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0; }
    }

    @keyframes shimmer {
      0%   { background-position: -200% center; }
      100% { background-position:  200% center; }
    }

    .animate-in { animation: fadeInUp 0.4s ease forwards; }

    /* ── Cards ── */
    .card {
      background: #0F1628;
      border: 1px solid #1E2D50;
      border-radius: 8px;
      transition: all 0.2s;
    }
    .card:hover { border-color: #243560; }

    /* ── Buttons ── */
    .btn-primary {
      background: linear-gradient(135deg, #00D4FF, #0099CC);
      color: #0A0E1A;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-family: 'Exo 2', sans-serif;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
      letter-spacing: 0.5px;
    }
    .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 20px rgba(0,212,255,0.4); }

    .btn-secondary {
      background: transparent;
      color: #00D4FF;
      border: 1px solid #00D4FF;
      padding: 9px 20px;
      border-radius: 6px;
      font-family: 'Exo 2', sans-serif;
      font-weight: 500;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-secondary:hover { background: rgba(0,212,255,0.1); }

    .btn-danger {
      background: rgba(255,77,106,0.15);
      color: #FF4D6A;
      border: 1px solid rgba(255,77,106,0.3);
      padding: 9px 20px;
      border-radius: 6px;
      font-family: 'Exo 2', sans-serif;
      font-weight: 500;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-danger:hover { background: rgba(255,77,106,0.25); }

    /* ── Inputs ── */
    input, select, textarea {
      background: #0A0E1A;
      border: 1px solid #1E2D50;
      color: #E8F0FF;
      padding: 10px 14px;
      border-radius: 6px;
      font-family: 'Exo 2', sans-serif;
      font-size: 13px;
      width: 100%;
      outline: none;
      transition: border-color 0.2s;
    }
    input:focus, select:focus, textarea:focus {
      border-color: #00D4FF;
      box-shadow: 0 0 0 3px rgba(0,212,255,0.1);
    }
    input::placeholder { color: #4A5E8A; }
    select option { background: #0F1628; }

    /* ── Tags ── */
    .tag {
      display: inline-flex;
      align-items: center;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    .tag-green  { background: rgba(0,229,160,0.15);  color: #00E5A0; border: 1px solid rgba(0,229,160,0.3);  }
    .tag-yellow { background: rgba(255,184,0,0.15);  color: #FFB800; border: 1px solid rgba(255,184,0,0.3);  }
    .tag-red    { background: rgba(255,77,106,0.15); color: #FF4D6A; border: 1px solid rgba(255,77,106,0.3); }
    .tag-blue   { background: rgba(0,212,255,0.15);  color: #00D4FF; border: 1px solid rgba(0,212,255,0.3);  }
    .tag-purple { background: rgba(139,92,246,0.15); color: #8B5CF6; border: 1px solid rgba(139,92,246,0.3); }
    .tag-orange { background: rgba(255,122,53,0.15); color: #FF7A35; border: 1px solid rgba(255,122,53,0.3); }

    /* ── Tables ── */
    table { width: 100%; border-collapse: collapse; }
    th {
      padding: 10px 14px;
      text-align: left;
      font-size: 11px;
      font-weight: 600;
      color: #4A5E8A;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-bottom: 1px solid #1E2D50;
      background: rgba(0,0,0,0.2);
    }
    td {
      padding: 12px 14px;
      font-size: 13px;
      border-bottom: 1px solid rgba(30,45,80,0.5);
      color: #C0D0F0;
    }
    tr:hover td { background: rgba(26,36,68,0.5); }

    /* ── Progress bar ── */
    .progress-bar {
      height: 6px;
      background: #1E2D50;
      border-radius: 3px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      border-radius: 3px;
      transition: width 0.8s ease;
    }

    /* ── Modal ── */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.7);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeInUp 0.2s ease;
    }
    .modal {
      background: #0F1628;
      border: 1px solid #243560;
      border-radius: 12px;
      padding: 28px;
      width: 90%;
      max-width: 600px;
      max-height: 85vh;
      overflow-y: auto;
    }

    /* ── Sidebar items ── */
    .sidebar-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      color: #7A90C0;
      transition: all 0.15s;
      white-space: nowrap;
    }
    .sidebar-item:hover  { background: #1A2444; color: #E8F0FF; }
    .sidebar-item.active { background: rgba(0,212,255,0.1); color: #00D4FF; border-left: 2px solid #00D4FF; }

    /* ── Stat card ── */
    .stat-card {
      background: #0F1628;
      border: 1px solid #1E2D50;
      border-radius: 8px;
      padding: 20px;
      position: relative;
      overflow: hidden;
    }

    /* ── Chart bar ── */
    .chart-bar {
      background: linear-gradient(180deg, #00D4FF, #0066AA);
      border-radius: 3px 3px 0 0;
      transition: height 0.8s ease;
    }

    /* ── Notification dot ── */
    .notification-dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: #FF4D6A;
      animation: blink 2s infinite;
    }
  `}</style>
);

export default GlobalStyles;

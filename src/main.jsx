// =============================================================
// src/main.jsx
// Vite entry point — mounts the React app
// =============================================================

import React    from "react";
import ReactDOM from "react-dom/client";
import App      from "./App";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

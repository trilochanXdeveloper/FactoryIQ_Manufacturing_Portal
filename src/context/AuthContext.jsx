// =============================================================
// src/context/AuthContext.jsx
// Authentication context — provides user state across the app
// =============================================================

import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

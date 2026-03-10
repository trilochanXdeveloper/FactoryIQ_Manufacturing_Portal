// =============================================================
// src/App.jsx
// Root component — wraps everything in AppProvider
// =============================================================

import { useState } from "react";
import GlobalStyles from "./styles/GlobalStyles";
import LoginPage    from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import MainApp      from "./components/layout/MainApp";
import { AppProvider } from "./context/AppContext";

export default function App() {
  const [authState, setAuthState] = useState("login");
  const [user,      setUser]      = useState(null);

  const handleLogin    = (u) => { setUser(u); setAuthState("app");      };
  const handleRegister = (u) => { setUser(u); setAuthState("app");      };
  const handleLogout   = ()  => { setUser(null); setAuthState("login"); };

  return (
    <AppProvider>
      <GlobalStyles />

      {authState === "login"    && (
        <LoginPage
          onLogin={handleLogin}
          onRegister={() => setAuthState("register")}
        />
      )}

      {authState === "register" && (
        <RegisterPage
          onBack={()     => setAuthState("login")}
          onRegister={handleRegister}
        />
      )}

      {authState === "app" && user && (
        <MainApp user={user} onLogout={handleLogout} />
      )}
    </AppProvider>
  );
}

import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import AccountsPage from "./pages/AccountsPage";
import TransactionsPage from "./pages/TransactionsPage";
import CardsPage from "./pages/CardsPage";

function TrustBankApp() {
  const { isAuthenticated, logout } = useAuth();
  const [authView, setAuthView] = useState("login");
  const [activeTab, setActiveTab] = useState("dashboard");

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
        <div className="max-w-5xl mx-auto mb-8 text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight">TrustBank</h1>
          <p className="text-sm text-slate-400 mt-1">Net Banking Portal</p>
        </div>
        {authView === "login" ? (
          <LoginPage onSwitchToRegister={() => setAuthView("register")} />
        ) : (
          <RegisterPage onSwitchToLogin={() => setAuthView("login")} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={logout} />
      <main className="max-w-5xl mx-auto px-4 py-6">
        {activeTab === "dashboard" && <DashboardPage />}
        {activeTab === "accounts" && <AccountsPage />}
        {activeTab === "transactions" && <TransactionsPage />}
        {activeTab === "cards" && <CardsPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TrustBankApp />
    </AuthProvider>
  );
}
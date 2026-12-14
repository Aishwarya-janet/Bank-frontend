import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function CurrencyFlag({ code }) {
  const c = (code || "").toUpperCase();
  if (c === "USD") {
    return (
      <svg viewBox="0 0 60 40" className="w-12 h-8 rounded shadow-sm shrink-0">
        <rect width="60" height="40" fill="#b22234" />
        <path d="M0 6h60M0 12h60M0 18h60M0 24h60M0 30h60M0 36h60" stroke="#fff" strokeWidth="3" />
        <rect width="26" height="22" fill="#3c3b6e" />
      </svg>
    );
  }
  if (c === "INR") {
    return (
      <svg viewBox="0 0 60 40" className="w-12 h-8 rounded shadow-sm shrink-0">
        <rect width="60" height="13.3" fill="#ff9933" />
        <rect y="13.3" width="60" height="13.4" fill="#ffffff" />
        <rect y="26.7" width="60" height="13.3" fill="#138808" />
        <circle cx="30" cy="20" r="4.5" fill="none" stroke="#000080" strokeWidth="1.2" />
      </svg>
    );
  }
  if (c === "EUR") {
    return (
      <svg viewBox="0 0 60 40" className="w-12 h-8 rounded shadow-sm shrink-0">
        <rect width="60" height="40" fill="#003399" />
        <circle cx="30" cy="20" r="10" fill="none" stroke="#ffcc00" strokeWidth="2" strokeDasharray="2 3.2" />
      </svg>
    );
  }
  if (c === "GBP") {
    return (
      <svg viewBox="0 0 60 40" className="w-12 h-8 rounded shadow-sm shrink-0">
        <rect width="60" height="40" fill="#012169" />
        <path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="6" />
        <path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" strokeWidth="3" />
        <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="10" />
        <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="6" />
      </svg>
    );
  }
  if (c === "JPY") {
    return (
      <svg viewBox="0 0 60 40" className="w-12 h-8 rounded shadow-sm shrink-0">
        <rect width="60" height="40" fill="#ffffff" />
        <circle cx="30" cy="20" r="9" fill="#bc002d" />
      </svg>
    );
  }
  return (
    <div className="w-12 h-8 rounded bg-slate-800 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
      {c || "CUR"}
    </div>
  );
}

function formatCardNumber(num) {
  const clean = String(num || "").replace(/\s+/g, "");
  return clean.replace(/(.{4})/g, "$1 ").trim();
}

export default function DashboardPage() {
  const [profile, setProfile] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadOverview() {
    setError("");
    setLoading(true);
    try {
      const [meData, dashData] = await Promise.all([
        apiRequest("/api/me").catch(() => null),
        apiRequest("/api/dashboard"),
      ]);
      setProfile(meData);
      setDashboard(dashData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  if (loading) {
    return <p className="text-slate-400 text-sm">Loading dashboard...</p>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-950/70 border border-red-700 text-red-200 text-sm">
        {error}
      </div>
    );
  }
function maskCardNumber(num) {
  const clean = String(num || "").replace(/\s+/g, "");
  if (clean.length <= 4) return clean;
  return `•••• •••• •••• ${clean.slice(-4)}`;
}

  const accounts = Array.isArray(dashboard?.accounts) ? dashboard.accounts : [];
  const cards = Array.isArray(dashboard?.cards) ? dashboard.cards : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
    <h2
  style={{ color: "#ffffff" }}
  className="text-xl font-semibold text-white"
>
  {profile?.fullName || profile?.username || "Account Overview"}
</h2>



          <p className="text-sm text-slate-400">
            {profile?.branchName ? `Branch: ${profile.branchName}` : "TrustBank Summary"}
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs uppercase text-slate-400">Total Account Balance</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {dashboard?.totalAccountBalance ?? 0}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs uppercase text-slate-400">Total Card Balance</p>
          <p className="text-2xl font-bold text-white mt-1">
            {dashboard?.totalCardBalance ?? 0}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs uppercase text-slate-400">Accounts</p>
          <p className="text-2xl font-bold text-white mt-1">
            {dashboard?.accountCount ?? accounts.length}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs uppercase text-slate-400">Cards</p>
          <p className="text-2xl font-bold text-white mt-1">
            {dashboard?.cardCount ?? cards.length}
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="text-base font-semibold text-white mb-4">Accounts & Balances</h3>
        {accounts.length === 0 ? (
          <p className="text-sm text-slate-400">No accounts found yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((acc, idx) => {
              const code = acc.currencyCode || acc.code;
              const symbol = acc.currencySymbol || acc.symbol || "";
              const label = acc.currencyLabel || acc.label || "Account";
              return (
                <div
                  key={acc.id ?? acc.accountNumber ?? idx}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/40 transition space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <CurrencyFlag code={code} />
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                      {code}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">{label}</p>
                    <p className="text-xs text-slate-500">#{acc.accountNumber}</p>
                  </div>
                  <div className="flex items-baseline justify-between pt-1 border-t border-slate-900">
                    <span className="text-lg font-bold text-emerald-400">
                      {symbol}
                      {acc.balance}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">{code}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="text-base font-semibold text-white mb-4">My Cards</h3>
        {cards.length === 0 ? (
          <p className="text-sm text-slate-400">No cards found yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cards.map((card, idx) => (
              <div
                key={card.cardId ?? card.cardNumber ?? idx}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/60 border border-slate-700/80 p-5 space-y-5 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-7 rounded-md bg-amber-300/90 border border-amber-200/60" />
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-900/90 text-emerald-400 border border-slate-700">
                      {card.status || (card.locked ? "BLOCKED" : "ACTIVE")}
                    </span>
                    <div className="flex -space-x-2">
                      <span className="w-5 h-5 rounded-full bg-red-500/90 inline-block" />
                      <span className="w-5 h-5 rounded-full bg-amber-400/90 inline-block" />
                    </div>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-base sm:text-lg tracking-widest text-white">
  {maskCardNumber(card.cardNumber)}
</p>

                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[11px] uppercase text-slate-400">Card Balance</p>
                    <p className="text-lg font-bold text-emerald-400">
                      ${card.balance ?? 0}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">
                      {card.expiryDate ? `Exp ${card.expiryDate}` : ""}
                    </p>
                    <p className="text-sm font-medium text-slate-200">
                      {card.cardHolder || profile?.fullName || "Card Holder"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const CURRENCY_OPTIONS = [
  { code: "USD", label: "US Dollar", symbol: "$" },
  { code: "INR", label: "Indian Rupee", symbol: "₹" },
  { code: "EUR", label: "Euro", symbol: "€" },
  { code: "GBP", label: "British Pound", symbol: "£" },
  { code: "JPY", label: "Japanese Yen", symbol: "¥" },
];

function CurrencyFlag({ code, className = "w-16 h-11" }) {
  const c = (code || "").toUpperCase();
  if (c === "USD") {
    return (
      <svg viewBox="0 0 60 40" className={`${className} rounded-md shadow`}>
        <rect width="60" height="40" fill="#b22234" />
        <path d="M0 6h60M0 12h60M0 18h60M0 24h60M0 30h60M0 36h60" stroke="#fff" strokeWidth="3" />
        <rect width="26" height="22" fill="#3c3b6e" />
      </svg>
    );
  }
  if (c === "INR") {
    return (
      <svg viewBox="0 0 60 40" className={`${className} rounded-md shadow`}>
        <rect width="60" height="13.3" fill="#ff9933" />
        <rect y="13.3" width="60" height="13.4" fill="#ffffff" />
        <rect y="26.7" width="60" height="13.3" fill="#138808" />
        <circle cx="30" cy="20" r="4.5" fill="none" stroke="#000080" strokeWidth="1.2" />
      </svg>
    );
  }
  if (c === "EUR") {
    return (
      <svg viewBox="0 0 60 40" className={`${className} rounded-md shadow`}>
        <rect width="60" height="40" fill="#003399" />
        <circle cx="30" cy="20" r="10" fill="none" stroke="#ffcc00" strokeWidth="2" strokeDasharray="2 3.2" />
      </svg>
    );
  }
  if (c === "GBP") {
    return (
      <svg viewBox="0 0 60 40" className={`${className} rounded-md shadow`}>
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
      <svg viewBox="0 0 60 40" className={`${className} rounded-md shadow`}>
        <rect width="60" height="40" fill="#ffffff" />
        <circle cx="30" cy="20" r="9" fill="#bc002d" />
      </svg>
    );
  }
  return (
    <div className={`${className} rounded-md bg-slate-800 flex items-center justify-center text-sm font-bold text-emerald-400`}>
      {c || "CUR"}
    </div>
  );
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [activeCode, setActiveCode] = useState("");
  const [openPanel, setOpenPanel] = useState("transfer"); // "create" | "transfer" | "convert"
  const [selectedCurrency, setSelectedCurrency] = useState("EUR");
  const [transferForm, setTransferForm] = useState({
    recipientAccountNumber: "",
    amount: "",
    description: "",
  });
  const [convertForm, setConvertForm] = useState({
    toCurrency: "",
    amount: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadAccounts() {
    setError("");
    try {
      const data = await apiRequest("/api/accounts");
      const list = Array.isArray(data) ? data : [];
      setAccounts(list);

      if (list.length > 0) {
        const currentStillExists = list.some((a) => a.currencyCode === activeCode);
        const chosenCode = currentStillExists ? activeCode : list[0].currencyCode;
        setActiveCode(chosenCode);

        const other = list.find((a) => a.currencyCode !== chosenCode);
        setConvertForm((prev) => ({
          ...prev,
          toCurrency: other ? other.currencyCode : "",
        }));
      } else {
        setOpenPanel("create");
      }

      const ownedCodes = new Set(list.map((a) => a.currencyCode));
      const nextAvailable = CURRENCY_OPTIONS.find((c) => !ownedCodes.has(c.code));
      if (nextAvailable) {
        setSelectedCurrency(nextAvailable.code);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  function handleSelectCurrencyTab(code) {
    setActiveCode(code);
    setError("");
    setMessage("");
    const other = accounts.find((a) => a.currencyCode !== code);
    setConvertForm((prev) => ({
      ...prev,
      toCurrency: other ? other.currencyCode : "",
    }));
  }

  async function handleCreateAccount(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    const chosen = CURRENCY_OPTIONS.find((c) => c.code === selectedCurrency);
    if (!chosen) return;

    try {
      await apiRequest("/api/accounts", { method: "POST", body: chosen });
      setMessage(`Account (${chosen.code}) created.`);
      setActiveCode(chosen.code);
      setOpenPanel("transfer");
      await loadAccounts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleTransfer(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await apiRequest("/api/accounts/transfer", {
        method: "POST",
        body: {
          code: activeCode,
          recipientAccountNumber: Number(transferForm.recipientAccountNumber),
          amount: Number(transferForm.amount),
          description: transferForm.description,
        },
      });
      setMessage("Transfer completed.");
      setTransferForm({ recipientAccountNumber: "", amount: "", description: "" });
      await loadAccounts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleConvert(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await apiRequest("/api/accounts/convert", {
        method: "POST",
        body: {
          fromCurrency: activeCode,
          toCurrency: convertForm.toCurrency,
          amount: Number(convertForm.amount),
        },
      });
      setMessage("Currency conversion completed.");
      setConvertForm((prev) => ({ ...prev, amount: "" }));
      await loadAccounts();
    } catch (err) {
      setError(err.message);
    }
  }

  const ownedCodes = new Set(accounts.map((a) => a.currencyCode));
  const selectedAccount = accounts.find((a) => a.currencyCode === activeCode) || accounts[0];
  const targetAccounts = accounts.filter((a) => a.currencyCode !== selectedAccount?.currencyCode);

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-950/70 border border-red-700 text-red-200 text-sm">
          {error}
        </div>
      )}
      {message && (
        <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-sm">
          {message}
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Balances ({accounts.length})
            </h2>
            <p className="text-xs text-slate-400">
              Select a currency tab to view its flag, balance, and actions
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpenPanel(openPanel === "create" ? "transfer" : "create")}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
          >
            + Create New Account
          </button>
        </div>

        {accounts.length > 0 && (
          <div className="flex flex-col items-center space-y-5">
            <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-950 border border-slate-800">
              {accounts.map((acc) => {
                const isSelected = acc.currencyCode === selectedAccount?.currencyCode;
                return (
                  <button
                    key={acc.accountNumber}
                    type="button"
                    onClick={() => handleSelectCurrencyTab(acc.currencyCode)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                      isSelected
                        ? "bg-emerald-600 text-white shadow"
                        : "text-slate-400 hover:text-white hover:bg-slate-900"
                    }`}
                  >
                    {acc.currencyCode}
                  </button>
                );
              })}
            </div>

            {selectedAccount && (
              <div className="flex flex-col items-center text-center space-y-2 py-2">
                <CurrencyFlag code={selectedAccount.currencyCode} className="w-16 h-11" />
                <p className="text-xs uppercase tracking-wider text-slate-400 pt-1">
                  Available Balance · {selectedAccount.currencyLabel}
                </p>
                <p className="text-3xl font-bold text-white">
                  {selectedAccount.currencySymbol} {selectedAccount.balance}
                </p>
                <p className="text-xs text-slate-500">
                  Account #: {selectedAccount.accountNumber}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setOpenPanel("transfer")}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
                  openPanel === "transfer"
                    ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                    : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                Transfer Funds
              </button>
              <button
                type="button"
                onClick={() => setOpenPanel("convert")}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
                  openPanel === "convert"
                    ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                    : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                Convert Currency
              </button>
            </div>
          </div>
        )}
      </div>

      {openPanel === "create" && (
        <form
          onSubmit={handleCreateAccount}
          className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
        >
          <h3 className="font-semibold text-white">Create Currency Account</h3>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Select Currency</label>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code} disabled={ownedCodes.has(c.code)}>
                  {c.code} — {c.label} ({c.symbol})
                  {ownedCodes.has(c.code) ? " [Created]" : ""}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={ownedCodes.size === CURRENCY_OPTIONS.length}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-sm font-medium text-white"
          >
            Create Account
          </button>
        </form>
      )}

      {openPanel === "transfer" && selectedAccount && (
        <form
          onSubmit={handleTransfer}
          className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">
              Transfer From {selectedAccount.currencyCode}
            </h3>
            <span className="text-xs text-emerald-400">
              {selectedAccount.currencySymbol} {selectedAccount.balance}
            </span>
          </div>
          <input
            type="number"
            placeholder="Recipient Account Number"
            value={transferForm.recipientAccountNumber}
            onChange={(e) =>
              setTransferForm({ ...transferForm, recipientAccountNumber: e.target.value })
            }
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Amount"
            value={transferForm.amount}
            onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={transferForm.description}
            onChange={(e) =>
              setTransferForm({ ...transferForm, description: e.target.value })
            }
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white"
          >
            Send Transfer
          </button>
        </form>
      )}

      {openPanel === "convert" && selectedAccount && (
        <form
          onSubmit={handleConvert}
          className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">
              Convert From {selectedAccount.currencyCode}
            </h3>
            <span className="text-xs text-emerald-400">
              {selectedAccount.currencySymbol} {selectedAccount.balance}
            </span>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">To Account</label>
            <select
              value={convertForm.toCurrency}
              onChange={(e) =>
                setConvertForm({ ...convertForm, toCurrency: e.target.value })
              }
              required
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
            >
              {targetAccounts.length === 0 ? (
                <option value="">Create another currency account first</option>
              ) : (
                targetAccounts.map((acc) => (
                  <option key={acc.accountNumber} value={acc.currencyCode}>
                    {acc.currencyCode} — {acc.currencyLabel} ({acc.currencySymbol} {acc.balance})
                  </option>
                ))
              )}
            </select>
          </div>
          <input
            type="number"
            step="0.01"
            placeholder="Amount"
            value={convertForm.amount}
            onChange={(e) => setConvertForm({ ...convertForm, amount: e.target.value })}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            disabled={targetAccounts.length === 0}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-sm font-medium text-white"
          >
            Convert
          </button>
        </form>
      )}
    </div>
  );
}
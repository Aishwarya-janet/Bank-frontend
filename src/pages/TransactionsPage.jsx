import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function formatRoute(tx) {
  const from =
    tx.sender ||
    tx.fromAccountNumber ||
    tx.fromAccount ||
    (tx.type === "CONVERSION" && tx.fromCurrency) ||
    "—";
  const to =
    tx.receiver ||
    tx.toAccountNumber ||
    tx.recipientAccountNumber ||
    tx.toAccount ||
    (tx.type === "CONVERSION" && tx.toCurrency) ||
    "—";

  if (from === "—" && to === "—") return "—";
  return `${from} → ${to}`;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadTransactions() {
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/api/transactions");
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Transactions</h2>
        <button
          type="button"
          onClick={loadTransactions}
          className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-950/70 border border-red-700 text-red-200 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-400 text-sm">Loading transactions...</p>
      ) : transactions.length === 0 ? (
        <p className="text-slate-400 text-sm">No transactions yet.</p>
      ) : (
        <div className="overflow-x-auto bg-slate-900 border border-slate-800 rounded-xl">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <tr>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">From → To</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {transactions.map((tx, idx) => (
                <tr key={tx.id ?? tx.txId ?? idx} className="text-slate-200">
                  <td className="py-3 px-4 font-medium">{tx.type}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-300">
                    {formatRoute(tx)}
                  </td>
                  <td className="py-3 px-4 text-emerald-400 font-semibold">{tx.amount}</td>
                  <td className="py-3 px-4 text-slate-400">{tx.fee ?? tx.txFee ?? 0}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-xs">
                      {tx.status || "COMPLETED"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{tx.description || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
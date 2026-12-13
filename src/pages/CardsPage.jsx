import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function formatCardNumber(num) {
  const clean = String(num || "").replace(/\s+/g, "");
  return clean.replace(/(.{4})/g, "$1 ").trim();
}

export default function CardsPage() {
  const [cards, setCards] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [selectedCardNumber, setSelectedCardNumber] = useState("");
  const [activeAction, setActiveAction] = useState("credit"); // "credit" | "debit" | "pin" | "create"
  const [createForm, setCreateForm] = useState({
    accountNumber: "",
    amount: "",
    pin: "",
    billingAddress: "",
  });
  const [opForm, setOpForm] = useState({
    amount: "",
    pin: "",
    newPin: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadCardsAndAccounts() {
    setError("");
    try {
      const [cardsData, accountsData] = await Promise.all([
        apiRequest("/api/cards"),
        apiRequest("/api/accounts").catch(() => []),
      ]);
      const cardList = Array.isArray(cardsData) ? cardsData : [];
      const accountList = Array.isArray(accountsData) ? accountsData : [];

      setCards(cardList);
      setAccounts(accountList);

      if (accountList.length > 0) {
        setCreateForm((prev) => ({
          ...prev,
          accountNumber: prev.accountNumber || String(accountList[0].accountNumber),
        }));
      }

      if (cardList.length > 0) {
        const stillExists = cardList.some((c) => c.cardNumber === selectedCardNumber);
        if (!stillExists) {
          setSelectedCardNumber(cardList[0].cardNumber);
        }
      } else {
        setActiveAction("create");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadCardsAndAccounts();
  }, []);

  const activeCard =
    cards.find((c) => c.cardNumber === selectedCardNumber) || cards[0] || null;

  async function handleCreateCard(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const payload = {
        accountNumber: createForm.accountNumber ? Number(createForm.accountNumber) : null,
        amount: createForm.amount !== "" ? Number(createForm.amount) : 0,
        pin: createForm.pin.trim(),
        billingAddress: createForm.billingAddress.trim(),
      };
      const created = await apiRequest("/api/cards/create", {
        method: "POST",
        body: payload,
      });
      setMessage(`Card ${created?.cardNumber || ""} created.`);
      if (created?.cardNumber) {
        setSelectedCardNumber(created.cardNumber);
      }
      setCreateForm((prev) => ({ ...prev, amount: "", pin: "", billingAddress: "" }));
      setActiveAction("credit");
      await loadCardsAndAccounts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreditOrDebit(e, action) {
    e.preventDefault();
    if (!activeCard) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/cards/${action}`, {
        method: "POST",
        body: {
          cardNumber: activeCard.cardNumber,
          amount: Number(opForm.amount),
          pin: opForm.pin.trim(),
        },
      });
      setMessage(action === "credit" ? "Card funded / credited." : "Card debited / withdrawn.");
      setOpForm((prev) => ({ ...prev, amount: "", pin: "" }));
      await loadCardsAndAccounts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleChangePin(e) {
    e.preventDefault();
    if (!activeCard) return;
    setError("");
    setMessage("");
    try {
      await apiRequest("/api/cards/change-pin", {
        method: "PUT",
        body: {
          cardNumber: activeCard.cardNumber,
          pin: opForm.newPin.trim(),
        },
      });
      setMessage("PIN updated.");
      setOpForm((prev) => ({ ...prev, newPin: "" }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleBlockCard() {
    if (!activeCard) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/cards/block/${activeCard.cardNumber}`, {
        method: "PUT",
      });
      setMessage("Card blocked.");
      await loadCardsAndAccounts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-white">Cards</h2>
        <button
          type="button"
          onClick={() => setActiveAction(activeAction === "create" ? "credit" : "create")}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
        >
          + Create Card
        </button>
      </div>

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

      {cards.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {cards.map((card) => {
            const isSelected = card.cardNumber === activeCard?.cardNumber;
            return (
              <button
                key={card.cardNumber}
                type="button"
                onClick={() => setSelectedCardNumber(card.cardNumber)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                  isSelected
                    ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                •••• {String(card.cardNumber).slice(-4)}
              </button>
            );
          })}
        </div>
      )}

      {activeCard && activeAction !== "create" && (
        <div className="flex flex-col items-center space-y-5">
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 border border-emerald-500/40 p-6 space-y-6 shadow-2xl shadow-emerald-950/60">
            <div className="flex items-center justify-between">
              <div className="w-11 h-8 rounded-md bg-amber-300/90 border border-amber-200/60" />
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-900/90 text-emerald-400 border border-slate-700">
                  {activeCard.status || (activeCard.locked ? "BLOCKED" : "ACTIVE")}
                </span>
                <div className="flex -space-x-2">
                  <span className="w-6 h-6 rounded-full bg-red-500/90 inline-block" />
                  <span className="w-6 h-6 rounded-full bg-amber-400/90 inline-block" />
                </div>
              </div>
            </div>

            <div>
              <p className="font-mono text-lg tracking-widest text-white">
                {formatCardNumber(activeCard.cardNumber)}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Exp {activeCard.expiryDate} · CVV {activeCard.cvv}
              </p>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] uppercase text-slate-400">Balance</p>
                <p className="text-xl font-bold text-emerald-400">
                  ${activeCard.balance ?? 0}
                </p>
              </div>
              <p className="text-sm font-medium text-slate-200">
                {activeCard.cardHolder}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setActiveAction("credit")}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
                activeAction === "credit"
                  ? "bg-emerald-600 text-white border-emerald-500"
                  : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
              }`}
            >
              + Fund / Credit
            </button>
            <button
              type="button"
              onClick={() => setActiveAction("debit")}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
                activeAction === "debit"
                  ? "bg-amber-600 text-white border-amber-500"
                  : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
              }`}
            >
              ⇄ Withdraw / Debit
            </button>
            <button
              type="button"
              onClick={() => setActiveAction("pin")}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
                activeAction === "pin"
                  ? "bg-slate-700 text-white border-slate-500"
                  : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
              }`}
            >
              Change PIN
            </button>
            <button
              type="button"
              onClick={handleBlockCard}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-red-950/70 hover:bg-red-800 text-red-200 border border-red-800 transition"
            >
              Block Card
            </button>
          </div>
        </div>
      )}

      {activeAction === "credit" && activeCard && (
        <form
          onSubmit={(e) => handleCreditOrDebit(e, "credit")}
          className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
        >
          <h3 className="font-semibold text-white">Fund / Credit Card</h3>
          <input
            type="number"
            step="0.01"
            placeholder="Amount to Credit"
            value={opForm.amount}
            onChange={(e) => setOpForm({ ...opForm, amount: e.target.value })}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white"
          >
            Credit Card
          </button>
        </form>
      )}

      {activeAction === "debit" && activeCard && (
        <form
          onSubmit={(e) => handleCreditOrDebit(e, "debit")}
          className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
        >
          <h3 className="font-semibold text-white">Withdraw / Debit Card</h3>
          <input
            type="number"
            step="0.01"
            placeholder="Amount to Debit"
            value={opForm.amount}
            onChange={(e) => setOpForm({ ...opForm, amount: e.target.value })}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <input
            type="password"
            maxLength={6}
            placeholder="Card PIN"
            value={opForm.pin}
            onChange={(e) => setOpForm({ ...opForm, pin: e.target.value })}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-sm font-medium text-white"
          >
            Debit Card
          </button>
        </form>
      )}

      {activeAction === "pin" && activeCard && (
        <form
          onSubmit={handleChangePin}
          className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
        >
          <h3 className="font-semibold text-white">Change Card PIN</h3>
          <input
            type="password"
            maxLength={6}
            placeholder="New PIN (4-6 digits)"
            value={opForm.newPin}
            onChange={(e) => setOpForm({ ...opForm, newPin: e.target.value })}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-sm font-medium text-white"
          >
            Update PIN
          </button>
        </form>
      )}

      {activeAction === "create" && (
        <form
          onSubmit={handleCreateCard}
          className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
        >
          <h3 className="font-semibold text-white">Create New Card</h3>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Select Account</label>
            <select
              value={createForm.accountNumber}
              onChange={(e) =>
                setCreateForm({ ...createForm, accountNumber: e.target.value })
              }
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
            >
              {accounts.length === 0 ? (
                <option value="">No accounts available</option>
              ) : (
                accounts.map((acc) => (
                  <option key={acc.accountNumber} value={String(acc.accountNumber)}>
                    {acc.currencyCode} — #{acc.accountNumber} ({acc.currencySymbol} {acc.balance})
                  </option>
                ))
              )}
            </select>
          </div>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Initial Amount (optional)"
            value={createForm.amount}
            onChange={(e) => setCreateForm({ ...createForm, amount: e.target.value })}
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <input
            type="password"
            maxLength={6}
            placeholder="PIN (4-6 digits)"
            value={createForm.pin}
            onChange={(e) => setCreateForm({ ...createForm, pin: e.target.value })}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Billing Address"
            value={createForm.billingAddress}
            onChange={(e) =>
              setCreateForm({ ...createForm, billingAddress: e.target.value })
            }
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white"
          >
            Create Card
          </button>
        </form>
      )}
    </div>
  );
}
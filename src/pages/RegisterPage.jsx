import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage({ onSwitchToLogin }) {
  const { register } = useAuth();
  const [branches, setBranches] = useState([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
    dateOfBirth: "1998-01-01",
    gender: "MALE",
    address: "",
    city: "",
    pincode: "",
    panNumber: "",
    monthlyIncome: "50000",
    branchId: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest("/api/branches", { auth: false })
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setBranches(list);
        if (list.length > 0) {
          const firstId = list[0].id ?? list[0].branchId ?? "";
          setForm((prev) => ({ ...prev, branchId: String(firstId) }));
        }
      })
      .catch(() => {
        // Branch dropdown remains empty if endpoint is unreachable
      });
  }, []);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSuccess("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        panNumber: form.panNumber.trim().toUpperCase(),
        monthlyIncome: form.monthlyIncome === "" ? null : Number(form.monthlyIncome),
        branchId: form.branchId ? Number(form.branchId) : null,
      };
      const res = await register(payload);
      setSuccess(res?.message || "Registration successful. You can sign in now.");
    } catch (err) {
      setError(err.message);
      if (err.fieldErrors && typeof err.fieldErrors === "object") {
        setFieldErrors(err.fieldErrors);
      }
    } finally {
      setLoading(false);
    }
  }

  function renderFieldError(name) {
    if (!fieldErrors[name]) return null;
    return <p className="mt-1 text-xs text-red-400">{fieldErrors[name]}</p>;
  }
function handleFieldChange(name, value) {
  let nextValue = value;

  if (name === "panNumber") {
    nextValue = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
  } else if (name === "phone") {
    nextValue = value.replace(/\D/g, "").slice(0, 15);
  } else if (name === "email") {
    nextValue = value.trim().slice(0, 100);
    const dotComIndex = nextValue.toLowerCase().indexOf(".com");
    if (dotComIndex !== -1) {
      nextValue = nextValue.slice(0, dotComIndex + 4);
    }
  }

  updateField(name, nextValue);
}
function isValidEmailFormat(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}
  return (
    <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-white">Open a TrustBank Profile</h2>
        <p className="text-sm text-slate-400">Select your branch and fill in your customer details.</p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-950/70 border border-red-700 text-red-200 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-sm">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-slate-300 mb-1">First Name</label>
            <input
              type="text"
              value={form.firstName}
              onChange={(e) => updateField("firstName", e.target.value)}
              required
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
            />
            {renderFieldError("firstName")}
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Last Name</label>
            <input
              type="text"
              value={form.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
              required
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
            />
            {renderFieldError("lastName")}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-slate-300 mb-1">Username</label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => updateField("username", e.target.value)}
              required
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
            />
            {renderFieldError("username")}
          </div>
         <div>
  <label className="block text-sm text-slate-300 mb-1">Email</label>
  <input
    type="email"
    maxLength={100}
    value={form.email}
    onChange={(e) => handleFieldChange("email", e.target.value)}
    required
    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
  />
  {renderFieldError("email")}
</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
         <div>
  <label className="block text-sm text-slate-300 mb-1">Phone</label>
  <input
    type="text"
    inputMode="numeric"
    maxLength={15}
    value={form.phone}
    onChange={(e) => handleFieldChange("phone", e.target.value)}
    required
    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
  />
  {renderFieldError("phone")}
</div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Date of Birth</label>
           <input
  type="date"
  value={form.dateOfBirth}
  onChange={(e) => updateField("dateOfBirth", e.target.value)}
  required
  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white [color-scheme:dark]"
/>
            {renderFieldError("dateOfBirth")}
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => updateField("gender", e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
            >
              <option value="MALE">MALE</option>
              <option value="FEMALE">FEMALE</option>
              <option value="OTHER">OTHER</option>
            </select>
            {renderFieldError("gender")}
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-1">Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => updateField("address", e.target.value)}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
          />
          {renderFieldError("address")}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-slate-300 mb-1">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
              required
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
            />
            {renderFieldError("city")}
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Pincode</label>
            <input
              type="text"
              value={form.pincode}
              onChange={(e) => updateField("pincode", e.target.value)}
              required
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
            />
            {renderFieldError("pincode")}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
  <label className="block text-sm text-slate-300 mb-1">PAN Number</label>
  <input
    type="text"
    maxLength={10}
    placeholder="ABCDE1234F"
    value={form.panNumber}
    onChange={(e) => handleFieldChange("panNumber", e.target.value)}
    required
    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white uppercase"
  />
  {renderFieldError("panNumber")}
</div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Monthly Income</label>
            <input
              type="number"
              step="0.01"
              value={form.monthlyIncome}
              onChange={(e) => updateField("monthlyIncome", e.target.value)}
              required
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
            />
            {renderFieldError("monthlyIncome")}
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Branch</label>
            <select
              value={form.branchId}
              onChange={(e) => updateField("branchId", e.target.value)}
              required
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
            >
              {branches.length === 0 ? (
                <option value="">No branches loaded</option>
              ) : (
                branches.map((b) => {
                  const id = b.id ?? b.branchId;
                  const label = b.branchName || b.name || `Branch #${id}`;
                  return (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  );
                })
              )}
            </select>
            {renderFieldError("branchId")}
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-1">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white"
          />
          {renderFieldError("password")}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-medium text-white"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </form>

      <div className="pt-2 border-t border-slate-800 text-sm text-slate-400 flex items-center justify-between">
        <span>Already registered?</span>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-emerald-400 hover:text-emerald-300 font-medium"
        >
          Back to login
        </button>
      </div>
    </div>
  );
}
import { useState } from "react";
import API from "./api";

const categories = ["Electronics", "Documents", "Keys", "Wallet", "Bag", "Clothing", "Jewellery", "Other"];

function LostItemForm({ onBack, onCreated }) {
  const [form, setForm] = useState({ itemName: "", category: "", description: "", location: "", date: "", time: "", image: null });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e) {
    e.preventDefault(); setMessage("");
    if (!localStorage.getItem("token")) return setMessage("Please login before reporting a lost item.");
    const data = new FormData();
    ["itemName", "category", "description", "location", "date", "time"].forEach((key) => data.append(key, form[key]));
    if (form.image) data.append("image", form.image);
    setLoading(true);
    try { await API.post("/lost-items", data); setMessage("Lost item reported successfully."); onCreated?.(); }
    catch (error) { setMessage(error.response?.data?.message || "Could not report the item."); }
    finally { setLoading(false); }
  }

  return <main className="form-page"><div className="form-card">
    <button className="back-btn" onClick={onBack}>← Back</button>
    <div className="form-title"><div className="form-icon">📢</div><h1>Report Lost Item</h1><p>Give enough detail to help someone recognize and return it.</p></div>
    <form onSubmit={submit}>
      <div className="form-row">
        <label>Item name<input value={form.itemName} onChange={(e) => update("itemName", e.target.value)} placeholder="e.g. Black iPhone 15" required /></label>
        <label>Category<select value={form.category} onChange={(e) => update("category", e.target.value)} required><option value="">Choose a category</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <div className="form-row"><label>Where was it lost?<input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Central Station" required /></label><label>Date<input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} required /></label></div>
      <div className="form-row"><label>Approximate time<input type="time" value={form.time} onChange={(e) => update("time", e.target.value)} required /></label><label>Item image <span className="optional">(optional)</span><input type="file" accept="image/*" onChange={(e) => update("image", e.target.files?.[0] || null)} /></label></div>
      <label>Description<textarea rows="4" value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Color, brand, identifying marks, etc." /></label>
      {message && <div className="form-message">{message}</div>}<button className="submit-btn" disabled={loading}>{loading ? "Submitting…" : "Report Lost Item"}</button>
    </form>
  </div></main>;
}
export default LostItemForm;

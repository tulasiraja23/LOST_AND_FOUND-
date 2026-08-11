import { useState } from "react";
import API from "./api";

const categories = ["Electronics", "Documents", "Keys", "Wallet", "Bag", "Clothing", "Jewellery", "Other"];

export default function FoundItemForm({ onBack, onCreated }) {
  const [form, setForm] = useState({ itemName: "", category: "", description: "", location: "", date: "", time: "", image: null, question: "", answer: "" });
  const [message, setMessage] = useState(""); const [loading, setLoading] = useState(false);
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault(); setMessage("");
    if (!localStorage.getItem("token")) return setMessage("Please login before reporting a found item.");
    const data = new FormData();
    ["itemName", "category", "description", "location", "date", "time"].forEach((key) => data.append(key, form[key]));
    if (form.image) data.append("image", form.image);
    data.append("verificationQuestions", JSON.stringify([{ question: form.question, answer: form.answer }]));
    setLoading(true);
    try { await API.post("/found-items", data); setMessage("Found item reported successfully."); onCreated?.(); }
    catch (error) { setMessage(error.response?.data?.message || "Could not report the item."); }
    finally { setLoading(false); }
  }

  return <main className="form-page"><div className="form-card">
    <button className="back-btn" onClick={onBack}>← Back</button>
    <div className="form-title"><div className="form-icon found">📦</div><h1>Report Found Item</h1><p>Help its owner find it without exposing private identifying details.</p></div>
    <form onSubmit={submit}>
      <div className="form-row"><label>Item name<input value={form.itemName} onChange={(e) => update("itemName", e.target.value)} placeholder="e.g. Brown leather wallet" required /></label><label>Category<select value={form.category} onChange={(e) => update("category", e.target.value)} required><option value="">Choose a category</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label></div>
      <div className="form-row"><label>Found at<input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Library entrance" required /></label><label>Date<input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} required /></label></div>
      <div className="form-row"><label>Approximate time<input type="time" value={form.time} onChange={(e) => update("time", e.target.value)} required /></label><label>Item image <span className="optional">(optional)</span><input type="file" accept="image/*" onChange={(e) => update("image", e.target.files?.[0] || null)} /></label></div>
      <label>Description<textarea rows="5" value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Describe what you found without revealing private identifying details." required /></label>
      <div className="verification-box"><h3>🔐 Owner verification</h3><p>You are the finder, so create a question about a private detail only the real owner is likely to know.</p><label>Question for the claimant<input value={form.question} onChange={(e) => update("question", e.target.value)} placeholder="What is inside the wallet?" required /></label><label>Correct answer<input value={form.answer} onChange={(e) => update("answer", e.target.value)} placeholder="A photo of my family" required /></label></div>
      {message && <div className="form-message">{message}</div>}<button className="submit-btn found-btn" disabled={loading}>{loading ? "Submitting…" : "Report Found Item"}</button>
    </form>
  </div></main>;
}

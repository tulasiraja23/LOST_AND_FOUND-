import { useEffect, useState } from "react";
import API from "./api";

export default function ClaimModal({ item, onClose }) {
  const [questions, setQuestions] = useState([]); const [answers, setAnswers] = useState([]);
  const [message, setMessage] = useState(""); const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/found-items/${item._id}`).then((res) => { const qs = res.data.verificationQuestions || []; setQuestions(qs); setAnswers(qs.map(() => "")); })
      .catch((error) => setMessage(error.response?.data?.message || "Could not load verification questions."))
      .finally(() => setLoading(false));
  }, [item._id]);

  async function submit(e) {
    e.preventDefault(); if (!localStorage.getItem("token")) return setMessage("Please login to claim an item.");
    setMessage(""); setLoading(true);
    try { const res = await API.post("/claims", { foundItemId: item._id, answers: answers.map((answer, i) => ({ question: questions[i]?.question, answer })) }); setMessage(res.data.message); }
    catch (error) { setMessage(error.response?.data?.message || "Verification failed."); }
    finally { setLoading(false); }
  }

  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={(e) => e.stopPropagation()}>
    <button className="modal-close" onClick={onClose}>×</button><span className="status-pill found">Owner check</span><h2>Claim: {item.itemName}</h2>
    <p>The finder created a private question. Answer it to prove you are the authorized owner.</p>
    {loading && !questions.length ? <p>Loading…</p> : <form onSubmit={submit}>{questions.map((q, i) => <label key={i}>{q.question}<input value={answers[i] || ""} onChange={(e) => setAnswers((a) => a.map((v, n) => n === i ? e.target.value : v))} required /></label>)}{message && <div className="form-message">{message}</div>}<button className="submit-btn" disabled={loading}>{loading ? "Checking…" : "Verify I Am The Owner"}</button></form>}
  </div></div>;
}

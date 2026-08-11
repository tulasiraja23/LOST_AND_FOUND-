import { useEffect, useState } from "react";
import API from "./api";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "Unknown date";
}

export default function ItemList({ type, search, onClaim }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    const endpoint = type === "lost" ? "/lost-items" : "/found-items";
    API.get(endpoint, { params: search ? { search } : {} })
      .then((res) => { if (active) { setItems(res.data); setStatus("ready"); } })
      .catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [type, search]);

  if (status === "loading") return <div className="empty-state">Loading items…</div>;
  if (status === "error") return <div className="empty-state">Could not load items. Is the backend running?</div>;
  if (!items.length) return <div className="empty-state">No {type} items match your search.</div>;

  return <div className="items-grid">{items.map((item) => (
    <article className="item-card" key={item._id}>
      {item.imageUrl ? <img src={item.imageUrl} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} /> : <div className="item-placeholder">{type === "lost" ? "🔎" : "📦"}</div>}
      <div className="item-body">
        <span className={`status-pill ${type}`}>{type === "lost" ? "Lost" : "Found"}</span>
        <h3>{item.itemName}</h3>
        <p>{item.description || "No description provided."}</p>
        <div className="item-meta"><span>📍 {item.location}</span><span>📅 {formatDate(item.date)}</span></div>
        {type === "found" && <button className="claim-btn" onClick={() => onClaim?.(item)}>I think this is mine →</button>}
      </div>
    </article>
  ))}</div>;
}

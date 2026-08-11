import { useEffect, useState } from "react";
import "./App.css";
import Auth from "./Auth";
import LostItemForm from "./LostItemForm";
import FoundItemForm from "./FoundItemForm";
import ItemList from "./ItemList";
import ClaimModal from "./ClaimModal";
import API from "./api";

export default function App() {
  const [view, setView] = useState("home");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  });
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [claimItem, setClaimItem] = useState(null);
  const [stats, setStats] = useState({ lost: 0, found: 0 });

  useEffect(() => {
    Promise.all([API.get("/lost-items"), API.get("/found-items")])
      .then(([lost, found]) => setStats({ lost: lost.data.length, found: found.data.length }))
      .catch(() => {});
  }, [view]);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setView("home");
  }

  function protectedView(next) {
    if (!user) return setView("auth");
    setView(next);
  }

  if (view === "auth") return <Auth onLogin={(u) => { setUser(u); setView("home"); }} />;
  if (view === "lost-form") return <LostItemForm onBack={() => setView("home")} onCreated={() => setView("lost")} />;
  if (view === "found-form") return <FoundItemForm onBack={() => setView("home")} onCreated={() => setView("found")} />;

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return <div className="app">
    <nav className="navbar">
      <button className="logo" onClick={() => setView("home")}>🔎 Lost<span>&</span>Found</button>
      <div className="nav-links">
        <button onClick={() => setView("home")}>Home</button>
        <button onClick={() => setView("lost")}>Lost Items</button>
        <button onClick={() => setView("found")}>Found Items</button>
        <button onClick={() => scrollTo("about")}>About</button>
      </div>
      <div className="nav-buttons">
        {user ? <>
          <span className="welcome-user">👤 {user.name || user.email}</span>
          <button className="login-btn" onClick={logout}>Logout</button>
        </> : <button className="register-btn" onClick={() => setView("auth")}>Login / Register</button>}
      </div>
    </nav>

    {view === "home" && <section className="hero-section" id="home">
      <div className="hero-content">
        <div className="badge">🔔 Reconnect. Recover. Return.</div>
        <h1>Lost something?<br /><span>Let's find it.</span></h1>
        <p>A simple and secure platform to report lost items, discover found belongings, and help return them to their rightful owners.</p>
        <div className="hero-buttons">
          <button className="primary-btn" onClick={() => protectedView("lost-form")}>Report Lost Item →</button>
          <button className="secondary-btn" onClick={() => protectedView("found-form")}>Report Found Item</button>
        </div>
      </div>
      <div className="hero-card">
        <div className="search-icon">🔍</div>
        <h3>Looking for something?</h3>
        <p>Search through recently reported lost and found items.</p>
        <form className="search-box" onSubmit={(e) => { e.preventDefault(); setQuery(search); setView("search"); }}>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items, locations…" />
          <button>Search</button>
        </form>
      </div>
    </section>}

    {view === "home" && <section className="features-section">
      <div className="section-heading"><p className="small-title">HOW IT WORKS</p><h2>Find what matters to you</h2><p>Report an item, search the community, and securely verify ownership.</p></div>
      <div className="feature-grid">
        <Feature icon="📢" cls="lost-icon" title="Report Lost" text="Tell the community what you lost and protect your item with a private verification question." action={() => protectedView("lost-form")} />
        <Feature icon="📦" cls="found-icon" title="Report Found" text="Post useful details about something you found so its owner has a chance to recognize it." action={() => protectedView("found-form")} />
        <Feature icon="🤝" cls="claim-icon" title="Claim an Item" text="Browse found reports and prove you are the owner by answering the finder's private question." action={() => setView("found")} />
      </div>
    </section>}

    {view === "home" && <section className="stats-section">
      <div><h2>{stats.lost + stats.found}</h2><p>Items Reported</p></div>
      <div><h2>{stats.found}</h2><p>Found Reports</p></div>
      <div><h2>{stats.lost}</h2><p>Lost Reports</p></div>
      <div><h2>24/7</h2><p>Platform Access</p></div>
    </section>}

    {view === "lost" && <section className="listing-page">
      <div className="listing-heading"><div><p className="small-title">COMMUNITY REPORTS</p><h1>Lost Items</h1><p>Search reports and verify ownership if you recognize something.</p></div><button className="primary-btn" onClick={() => protectedView("lost-form")}>+ Report Lost</button></div>
      <div className="list-search"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search lost items…" /><button onClick={() => setQuery(search)}>Search</button></div>
      <ItemList type="lost" search={query} onClaim={(item) => setClaimItem(item)} />
    </section>}

    {view === "found" && <section className="listing-page">
      <div className="listing-heading"><div><p className="small-title">COMMUNITY REPORTS</p><h1>Found Items</h1><p>See what members of the community have found.</p></div><button className="primary-btn" onClick={() => protectedView("found-form")}>+ Report Found</button></div>
      <div className="list-search"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search found items…" /><button onClick={() => setQuery(search)}>Search</button></div>
      <ItemList type="found" search={query} onClaim={(item) => setClaimItem(item)} />
    </section>}

    {view === "search" && <section className="listing-page">
      <div className="listing-heading"><div><p className="small-title">SEARCH</p><h1>Results for “{query || "all items"}”</h1><p>Check both lost and found reports.</p></div></div>
      <h2 className="list-subtitle">Lost reports</h2><ItemList type="lost" search={query} onClaim={(item) => setClaimItem(item)} />
      <h2 className="list-subtitle">Found reports</h2><ItemList type="found" search={query} onClaim={(item) => setClaimItem(item)} />
    </section>}

    <footer id="about"><div><h3>🔎 Lost&Found</h3><p>Helping people reconnect with their lost belongings through community reporting and secure ownership verification.</p></div><div><h4>Quick Links</h4><button onClick={() => setView("home")}>Home</button><button onClick={() => setView("lost")}>Lost Items</button><button onClick={() => setView("found")}>Found Items</button></div><div><h4>Account</h4><button onClick={() => setView("auth")}>Login / Register</button></div></footer>

    {claimItem && <ClaimModal item={claimItem} onClose={() => setClaimItem(null)} />}
  </div>;
}

function Feature({ icon, cls, title, text, action }) {
  return <div className="feature-card"><div className={`feature-icon ${cls}`}>{icon}</div><h3>{title}</h3><p>{text}</p><button onClick={action}>{title === "Claim an Item" ? "View Items →" : `${title} →`}</button></div>;
}

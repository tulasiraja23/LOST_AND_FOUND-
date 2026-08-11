import { useState } from "react";
import API from "./api";

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault(); setMessage(""); setLoading(true);
    try {
      if (isLogin) {
        const { data } = await API.post("/auth/login", { email: form.email, password: form.password });
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        onLogin(data.user);
      } else {
        await API.post("/auth/register", form);
        setMessage("Registration successful. You can now login.");
        setIsLogin(true);
        setForm((f) => ({ ...f, password: "" }));
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  return <div className="auth-page"><div className="auth-card">
    <div className="auth-icon">🔎</div>
    <h2>{isLogin ? "Welcome Back!" : "Create Account"}</h2>
    <p>{isLogin ? "Login to continue to Lost & Found" : "Join the community and help reconnect belongings."}</p>
    <form onSubmit={submit}>
      {!isLogin && <label>Name<input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name" required /></label>}
      <label>Email<input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" required /></label>
      <label>Password<input type="password" minLength="6" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 6 characters" required /></label>
      <button className="submit-btn" disabled={loading}>{loading ? "Please wait…" : isLogin ? "Login" : "Create Account"}</button>
    </form>
    {message && <div className="form-message">{message}</div>}
    <div className="auth-switch">{isLogin ? "Don't have an account?" : "Already have an account?"} <button onClick={() => { setIsLogin(!isLogin); setMessage(""); }}> {isLogin ? "Register" : "Login"}</button></div>
  </div></div>;
}

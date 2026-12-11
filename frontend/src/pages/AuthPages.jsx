import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Notice from "../components/Notice";
function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setError(""); setBusy(true);
    try { isRegister ? await register(form) : await login({ email: form.email, password: form.password }); navigate("/services"); }
    catch (err) { setError(err.response?.data?.message || "Unable to authenticate"); }
    finally { setBusy(false); }
  };
  return <section className="auth-card"><p className="eyebrow">WELCOME</p><h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
    <p className="muted">{isRegister ? "Create an account to book trusted services." : "Sign in to manage your service bookings."}</p>
    <Notice error={error} />
    <form onSubmit={submit} className="form">
      {isRegister && <label>Full name<input name="name" value={form.name} onChange={change} minLength="2" required /></label>}
      <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
      <label>Password<input type="password" name="password" value={form.password} onChange={change} minLength="8" required /></label>
      <button className="btn" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}</button>
    </form>
    <p className="muted">{isRegister ? "Already registered?" : "New here?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></p>
  </section>;
}
export const LoginPage = () => <AuthForm mode="login" />;
export const RegisterPage = () => <AuthForm mode="register" />;

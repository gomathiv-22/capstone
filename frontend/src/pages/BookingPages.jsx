import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/client";
import Notice from "../components/Notice";

export function NewBookingPage() {
  const [params] = useSearchParams();
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ service: params.get("service") || "", scheduledAt: "", timeSlot: "09:00", notes: "" });
  const [request, setRequest] = useState("");
  const [suggestion, setSuggestion] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get("/services").then(r => setServices(r.data.data)).catch(() => setError("Unable to load services")); }, []);
  const suggest = async () => {
    setError(""); setSuggestion(null); setBusy(true);
    try { const { data } = await api.post("/ai/suggest", { request }); setSuggestion(data.data); }
    catch (e) { setError(e.response?.data?.message || "Suggestion unavailable"); }
    finally { setBusy(false); }
  };
  const submit = async e => {
    e.preventDefault(); setError(""); setSuccess(""); setBusy(true);
    try {
      await api.post("/bookings", { ...form, scheduledAt: new Date(`${form.scheduledAt}T00:00:00`).toISOString() });
      setSuccess("Booking created successfully."); setForm({ service: "", scheduledAt: "", timeSlot: "09:00", notes: "" });
    } catch (e) { setError(e.response?.data?.message || "Unable to create booking"); }
    finally { setBusy(false); }
  };
  const pick = id => setForm(v => ({ ...v, service: id }));
  return <section className="narrow"><p className="eyebrow">BOOK A SERVICE</p><h1>New booking</h1><p className="muted">Describe the issue and let the assistant recommend a service, or choose one yourself.</p>
    <div className="suggest-box"><label>What do you need help with?<textarea value={request} onChange={e => setRequest(e.target.value)} placeholder="Example: My AC is leaking water…" rows="3" /></label><button className="btn btn-secondary" disabled={busy || request.trim().length < 5} onClick={suggest}>{busy ? "Thinking…" : "Suggest service"}</button>
      {suggestion && <div className="suggest-result"><div className="result-head"><strong>Suggestion</strong><span className="pill">{suggestion.source}</span></div><p>Category: <strong>{suggestion.category}</strong> · Urgency: <strong>{suggestion.urgency}</strong></p><p className="muted">{suggestion.reasoning}</p>{suggestion.suggestedServices.map(id => { const s = services.find(x => x._id === id); return s ? <button key={id} className="suggest-choice" onClick={() => pick(id)}>{s.name} · ₹{s.price} <span>Choose</span></button> : null; })}</div>}
    </div>
    <Notice error={error} success={success} />
    <form className="form panel" onSubmit={submit}>
      <label>Service<select required value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}><option value="">Choose a service</option>{services.map(s => <option key={s._id} value={s._id}>{s.name} · ₹{s.price}</option>)}</select></label>
      <div className="two-col"><label>Date<input type="date" min={new Date().toISOString().slice(0, 10)} required value={form.scheduledAt} onChange={e => setForm({ ...form, scheduledAt: e.target.value })} /></label><label>Time slot<select value={form.timeSlot} onChange={e => setForm({ ...form, timeSlot: e.target.value })}>{["09:00","10:00","11:00","12:00","14:00","15:00","16:00","17:00"].map(t => <option key={t}>{t}</option>)}</select></label></div>
      <label>Notes (optional)<textarea rows="3" maxLength="500" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
      <button className="btn" disabled={busy}>{busy ? "Submitting…" : "Confirm booking"}</button>
    </form>
  </section>;
}

export function MyBookingsPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = () => api.get("/bookings").then(r => setItems(r.data.data)).catch(e => setError(e.response?.data?.message || "Unable to load bookings")).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const cancel = async id => { if (!window.confirm("Cancel this booking?")) return; try { await api.delete(`/bookings/${id}`); load(); } catch (e) { setError(e.response?.data?.message || "Cancellation failed"); } };
  if (loading) return <p className="center">Loading bookings…</p>;
  return <><p className="eyebrow">YOUR ACTIVITY</p><h1>My bookings</h1><Notice error={error} />{items.length ? <div className="booking-list">{items.map(b => <article className="booking-card" key={b._id}><div><p className="eyebrow">{b.service?.category}</p><h3>{b.service?.name || "Service"}</h3><p className="muted">{new Date(b.scheduledAt).toLocaleDateString()} · {b.timeSlot}</p><p>{b.notes}</p></div><div className="booking-actions"><span className={`status ${b.status}`}>{b.status}</span>{b.status === "pending" && <button className="btn btn-small btn-outline" onClick={() => cancel(b._id)}>Cancel</button>}</div></article>)}</div> : <p className="empty">You have no bookings yet. <a href="/services">Browse services</a>.</p>}</>;
}

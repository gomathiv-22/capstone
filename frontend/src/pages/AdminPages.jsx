import { useEffect, useState } from "react";
import api from "../api/client";
import Notice from "../components/Notice";

export function AdminServicesPage() {
  const blank = { name: "", description: "", category: "plumbing", price: 0, durationMinutes: 30, isActive: true };
  const [form, setForm] = useState(blank), [items, setItems] = useState([]), [editing, setEditing] = useState(null), [error, setError] = useState(""), [success, setSuccess] = useState("");
  const load = () => api.get("/services/admin/all").then(r => setItems(r.data.data)).catch(e => setError(e.response?.data?.message || "Load failed"));
  useEffect(() => { load(); }, []);
  const submit = async e => { e.preventDefault(); setError(""); setSuccess(""); try { editing ? await api.patch(`/services/${editing}`, form) : await api.post("/services", form); setSuccess(editing ? "Service updated." : "Service created."); setEditing(null); setForm(blank); load(); } catch (e) { setError(e.response?.data?.message || "Save failed"); } };
  const edit = s => { setEditing(s._id); setForm({ name: s.name, description: s.description, category: s.category, price: s.price, durationMinutes: s.durationMinutes, isActive: s.isActive }); };
  const remove = async id => { if (!window.confirm("Delete this service?")) return; try { await api.delete(`/services/${id}`); load(); } catch (e) { setError(e.response?.data?.message || "Delete failed"); } };
  return <><p className="eyebrow">ADMINISTRATION</p><h1>Manage services</h1><Notice error={error} success={success} /><div className="admin-layout"><form className="form panel" onSubmit={submit}><h3>{editing ? "Edit service" : "Add service"}</h3>
    <label>Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Description<textarea required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
    <label>Category<input required value={form.category} onChange={e => setForm({ ...form, category: e.target.value.toLowerCase() })} /></label><div className="two-col"><label>Price<input type="number" min="0" required value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} /></label><label>Duration (min)<input type="number" min="5" required value={form.durationMinutes} onChange={e => setForm({ ...form, durationMinutes: Number(e.target.value) })} /></label></div>
    <label className="check-label"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} /> Active</label><button className="btn">{editing ? "Save changes" : "Create service"}</button>{editing && <button type="button" className="btn btn-outline" onClick={() => { setEditing(null); setForm(blank); }}>Cancel edit</button>}</form>
    <div className="admin-items">{items.map(s => <article className="list-row" key={s._id}><div><strong>{s.name}</strong><p className="muted">{s.category} · ₹{s.price} · {s.isActive ? "Active" : "Inactive"}</p></div><div className="inline-actions"><button className="btn btn-small btn-outline" onClick={() => edit(s)}>Edit</button><button className="btn btn-small btn-danger" onClick={() => remove(s._id)}>Delete</button></div></article>)}</div></div></>;
}

export function AdminBookingsPage() {
  const [items, setItems] = useState([]), [error, setError] = useState("");
  const load = () => api.get("/bookings/admin").then(r => setItems(r.data.data.items)).catch(e => setError(e.response?.data?.message || "Unable to load bookings"));
  useEffect(() => { load(); }, []);
  const update = async (id, status) => { try { await api.patch(`/bookings/${id}/status`, { status }); load(); } catch (e) { setError(e.response?.data?.message || "Status update failed"); } };
  return <><p className="eyebrow">ADMINISTRATION</p><h1>All bookings</h1><Notice error={error} />{items.map(b => <article className="booking-card" key={b._id}><div><h3>{b.service?.name}</h3><p className="muted">{b.customer?.name} · {b.customer?.email}</p><p>{new Date(b.scheduledAt).toLocaleDateString()} · {b.timeSlot}</p></div><div className="booking-actions"><span className={`status ${b.status}`}>{b.status}</span><select aria-label="Change booking status" value={b.status} onChange={e => update(b._id, e.target.value)}><option value={b.status}>{b.status}</option>{(b.status === "pending" ? ["confirmed", "cancelled"] : b.status === "confirmed" ? ["completed", "cancelled"] : []).map(s => <option key={s} value={s}>{s}</option>)}</select></div></article>)}</>;
}

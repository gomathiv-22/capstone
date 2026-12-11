import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get("/services").then(r => setServices(r.data.data)).catch(e => setError(e.response?.data?.message || "Could not load services")).finally(() => setLoading(false)); }, []);
  if (loading) return <p className="center">Loading services…</p>;
  return <><section className="hero"><p className="eyebrow">LOCAL HELP, MADE SIMPLE</p><h1>Book the right service.<br /><span>At the right time.</span></h1><p>Find practical help for everyday home maintenance and care.</p></section>
    {error && <div className="notice error">{error}</div>}
    <div className="section-heading"><div><p className="eyebrow">OUR SERVICES</p><h2>Available services</h2></div><span className="muted">{services.length} services</span></div>
    <div className="service-grid">{services.map(s => <article className="service-card" key={s._id}><div className="service-icon">{(s.category || "S").slice(0, 1).toUpperCase()}</div><p className="eyebrow">{s.category}</p><h3>{s.name}</h3><p className="muted">{s.description}</p><div className="service-meta"><strong>₹{s.price}</strong><span>{s.durationMinutes} min</span></div><Link className="btn btn-block" to={`/bookings/new?service=${s._id}`}>Book service</Link></article>)}</div>
    {!services.length && <p className="empty">No active services are available yet.</p>}
  </>;
}

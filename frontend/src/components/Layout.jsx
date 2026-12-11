import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return <div className="app-shell">
    <header className="topbar"><Link className="brand" to="/services">Smart<span>Service</span></Link>
      <nav>
        <NavLink to="/services">Services</NavLink>
        {user && user.role === "customer" && <><NavLink to="/bookings/new">New booking</NavLink><NavLink to="/bookings">My bookings</NavLink></>}
        {user?.role === "admin" && <><NavLink to="/admin/services">Manage services</NavLink><NavLink to="/admin/bookings">All bookings</NavLink></>}
      </nav>
      <div className="account">{user ? <><span>{user.name}</span><button className="btn btn-small btn-outline" onClick={() => { logout(); navigate("/login"); }}>Log out</button></> : <Link to="/login">Log in</Link>}</div>
    </header>
    <main className="container"><Outlet /></main>
    <footer>Smart Service Booking · Demo project using synthetic data</footer>
  </div>;
}

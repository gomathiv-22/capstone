import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import Layout from "./components/Layout";
import ServicesPage from "./pages/ServicesPage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import { NewBookingPage, MyBookingsPage } from "./pages/BookingPages";
import { AdminServicesPage, AdminBookingsPage } from "./pages/AdminPages";
export default function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<Navigate to="/services" replace />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute roles={["customer"]} />}>
        <Route path="/bookings/new" element={<NewBookingPage />} />
        <Route path="/bookings" element={<MyBookingsPage />} />
      </Route>
      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/admin/services" element={<AdminServicesPage />} />
        <Route path="/admin/bookings" element={<AdminBookingsPage />} />
      </Route>
      <Route path="*" element={<div className="empty"><h2>Page not found</h2></div>} />
    </Route>
  </Routes></AuthProvider></BrowserRouter>;
}

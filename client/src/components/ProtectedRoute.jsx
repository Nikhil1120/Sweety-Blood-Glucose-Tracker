import { Navigate, Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { isLoggedIn } from "../services/api";
import "../styles/dashboard.css";

// Layout for logged-in pages. Visitors without a token go to the login page.
function ProtectedRoute() {
  if (!isLoggedIn()) return <Navigate to="/" replace />;

  return (
    <div className="layout">
      <Sidebar />
      <div className="layout-main">
        <Navbar />
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default ProtectedRoute;

import { NavLink, useNavigate } from "react-router-dom";
import { BarChart3, Heart, LayoutDashboard, LogOut } from "lucide-react";
import { clearSession } from "../services/api";

function Sidebar() {
  const navigate = useNavigate();

  const logout = () => {
    clearSession();
    navigate("/", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Heart size={24} fill="currentColor" />
        <span>Sweety</span>
      </div>
      <nav>
        <NavLink to="/dashboard">
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
        <NavLink to="/reports">
          <BarChart3 size={18} /> Reports
        </NavLink>
        <button type="button" onClick={logout}>
          <LogOut size={18} /> Logout
        </button>
      </nav>
    </aside>
  );
}

export default Sidebar;

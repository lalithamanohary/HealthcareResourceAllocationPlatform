import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navStyles = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-hospital-700 text-white" : "text-slate-700 hover:bg-hospital-100"
  }`;

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-hospital-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="rounded-lg bg-hospital-600 px-2 py-1 text-xs font-bold text-white">
            HRAP
          </span>
          <span className="text-sm font-semibold text-slate-700 sm:text-base">
            Healthcare Resource Allocation
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-2">
          <NavLink to="/dashboard" className={navStyles}>
            Dashboard
          </NavLink>
          <NavLink to="/doctors" className={navStyles}>
            Doctors
          </NavLink>
          <NavLink to="/beds" className={navStyles}>
            Beds
          </NavLink>
          <NavLink to="/appointments" className={navStyles}>
            Appointments
          </NavLink>
          <NavLink to="/records" className={navStyles}>
            Records
          </NavLink>
          <NavLink to="/nurses" className={navStyles}>
            Nurses
          </NavLink>
          {(user?.role === "admin" || user?.role === "doctor") && (
            <>
              <NavLink to="/patients" className={navStyles}>
                Patients
              </NavLink>
              <NavLink to="/emergency" className={navStyles}>
                Emergency
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden text-right text-xs text-slate-600 sm:block">
            <p className="font-semibold text-slate-700">{user?.name}</p>
            <p className="uppercase tracking-wide">{user?.role}</p>
          </div>
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

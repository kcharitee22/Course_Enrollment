import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const AdminLayout = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert(error.response?.data?.message || "Unable to log out.");
    }
  };

  const menuItems = [
    { name: "Overview", path: "/admin" },
    { name: "Course Management", path: "/admin/courses" },
    { name: "Module Management", path: "/admin/modules" },
    { name: "Lesson Management", path: "/admin/lessons" },
    { name: "Student Management", path: "/admin/students" },
    { name: "Enrollment Management", path: "/admin/enrollments" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Permanent sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 bg-slate-950 text-white p-6 min-h-screen sticky top-0">
        <h1 className="text-2xl font-bold text-orange-500 mb-10">
          ClassEnroll
        </h1>

        <p className="text-xs uppercase text-slate-400 mb-4">
          Administration
        </p>

        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-lg transition ${
                  isActive
                    ? "bg-orange-500 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 pt-6">
          <p className="text-sm text-slate-400 mb-3">
            Signed in as {user?.name || "Administrator"}
          </p>

          <button
            onClick={handleLogout}
            className="w-full px-4 py-3 rounded-lg text-left text-red-400 hover:bg-slate-800 transition"
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* The page selected by the admin appears here */}
      <main className="flex-1 min-w-0 p-6 md:p-10">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
import { useLocation } from "react-router-dom";

const AdminComingSoon = () => {
  const location = useLocation();

  const pageNames = {
    "/admin/modules": "Module Management",
    "/admin/lessons": "Lesson Management",
    "/admin/students": "Student Management",
    "/admin/enrollments": "Enrollment Management",
  };

  const pageName = pageNames[location.pathname];

  return (
    <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200">
      <p className="text-sm font-semibold text-orange-600">
        ADMINISTRATION
      </p>

      <h1 className="text-3xl font-bold text-slate-900 mt-2">
        {pageName}
      </h1>

      <p className="text-slate-500 mt-3">
        This section is not built yet. We'll develop it next.
      </p>
    </div>
  );
};

export default AdminComingSoon;
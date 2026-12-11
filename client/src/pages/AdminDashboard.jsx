
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";

const AdminDashboard = () => {
  const { user } = useAuth();

  // Store courses retrieved from MongoDB.
  const [courses, setCourses] = useState([]);

  // Track loading and errors.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve courses when the dashboard loads.
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get("/courses");

        setCourses(response.data.courses || []);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          "Unable to load courses."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Calculate course statistics.
  const totalCourses = courses.length;

  const publishedCourses = courses.filter(
    (course) => course.status === "published"
  ).length;

  const draftCourses = courses.filter(
    (course) => course.status === "draft"
  ).length;

  const archivedCourses = courses.filter(
    (course) => course.status === "archived"
  ).length;

  const statistics = [
    {
      title: "Total Courses",
      value: totalCourses,
      icon: "📚",
    },
    {
      title: "Published Courses",
      value: publishedCourses,
      icon: "✅",
    },
    {
      title: "Draft Courses",
      value: draftCourses,
      icon: "📝",
    },
    {
      title: "Archived Courses",
      value: archivedCourses,
      icon: "📦",
    },
  ];

  return (
    <div className="space-y-10">

      {/* Dashboard Header */}
      <header>
        <span className="text-sm font-semibold text-orange-600">
          ADMINISTRATION
        </span>

        <h2 className="text-3xl font-bold text-slate-900 mt-2">
          Admin Dashboard
        </h2>

        <p className="text-slate-500 mt-2">
          Welcome back, {user?.name || "Administrator"}!
        </p>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

        {statistics.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, delay: index * 0.07 }}
            whileHover={{ y: -4 }}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-lg"
          >
            <div className="flex justify-between items-center">
              <p className="text-slate-500 text-sm">
                {stat.title}
              </p>

              <span className="text-2xl">
                {stat.icon}
              </span>
            </div>

            <h3 className="text-3xl font-bold text-slate-900 mt-4">
              {loading ? "..." : stat.value}
            </h3>
          </motion.div>
        ))}

      </section>

      {/* Recent Courses */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">

        <div className="mb-6">
          <h3 className="text-xl font-bold text-slate-900">
            Recent Courses
          </h3>

          <p className="text-slate-500 text-sm mt-1">
            Courses stored in your database.
          </p>
        </div>

        {loading && (
          <p className="text-slate-500 py-6">
            Loading courses...
          </p>
        )}

        {!loading && error && (
          <p className="text-red-600 bg-red-50 p-4 rounded-lg">
            {error}
          </p>
        )}

        {!loading && !error && courses.length === 0 && (
          <p className="text-slate-500 py-6">
            No courses have been created yet.
          </p>
        )}

        {!loading && !error && courses.length > 0 && (
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-sm">
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Code</th>
                  <th className="py-3 pr-4">Instructor</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {courses.map((course) => (
                  <tr
                    key={course._id}
                    className="border-b border-slate-100"
                  >
                    <td className="py-4 pr-4 font-semibold text-slate-800">
                      {course.title}
                    </td>

                    <td className="py-4 pr-4 text-slate-600">
                      {course.code}
                    </td>

                    <td className="py-4 pr-4 text-slate-600">
                      {course.instructor || "Not assigned"}
                    </td>

                    <td className="py-4">
                      <span className="capitalize text-sm font-semibold">
                        {course.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>

    </div>
  );
};

export default AdminDashboard;

import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";
import { StatCard } from "../components/ui/StatCard";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../components/ui/Table";

const AdminDashboard = () => {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      label: "Courses in your catalog",
      variant: "primary",
      icon: "📚",
    },
    {
      title: "Published Courses",
      value: publishedCourses,
      label: "Visible to students",
      variant: "success",
      icon: "✅",
    },
    {
      title: "Draft Courses",
      value: draftCourses,
      label: "Not yet published",
      variant: "warning",
      icon: "📝",
    },
    {
      title: "Archived Courses",
      value: archivedCourses,
      label: "Retired courses",
      variant: "danger",
      icon: "📦",
    },
  ];

  return (
    <div className="page-container space-y-10">
      {/* Dashboard Header */}
      <header className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-wider text-orange-600">
          Administration
        </span>
        <h2 className="section-title">
          Admin Dashboard
        </h2>
        <p className="text-slate-500">
          Welcome back, {user?.name || "Administrator"}!
        </p>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {statistics.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={loading ? "..." : stat.value}
            label={stat.label}
            icon={stat.icon}
            variant={stat.variant}
          />
        ))}
      </section>

      {/* Recent Courses */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="px-6 py-6 border-b border-slate-200/60 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Recent Courses
          </h3>
          <p className="text-slate-500 text-sm mt-1 dark:text-slate-400">
            Courses stored in your database.
          </p>
        </div>

        {loading && (
          <div className="p-8 text-center">
            <div className="inline-block animate-pulse rounded-full h-8 w-8 bg-orange-500" />
            <p className="mt-4 text-slate-500">Loading courses...</p>
          </div>
        )}

        {!loading && error && (
          <div className="p-6 rounded-b-2xl bg-red-50 border-b border-red-100 p-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {!loading && !error && courses.length === 0 && (
          <div className="p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 8.068 9.246 9.141 7 10c-2.257.86-3.527 2.127-3.527 3.527 0 1.401 1.27 2.53 2.827 3.141 1.557.602 3.176.773 4.722.773 1.545 0 3.165-.171 4.722-.773 1.557-.602 2.827-1.74 2.827-3.141 0-1.4-1.27-2.667-3.527-3.527.549-0.857 1.454-1.58 2.438-1.952M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /></svg>
            </div>
            <p className="text-slate-500">No courses have been created yet.</p>
          </div>
        )}

        {!loading && !error && courses.length > 0 && (
          <div className="overflow-x-auto p-4 sm:p-6">
            <Table>
              <TableHeader>
                <TableCell className="pr-4">Course</TableCell>
                <TableCell className="pr-4">Code</TableCell>
                <TableCell className="pr-4">Instructor</TableCell>
                <TableCell>Status</TableCell>
              </TableHeader>
              <TableBody>
                {courses.slice(0, 10).map((course) => (
                  <TableRow key={course._id}>
                    <TableCell className="font-semibold text-slate-800 dark:text-slate-100 pr-4">{course.title}</TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400 pr-4">{course.code}</TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400 pr-4">{course.instructor || "Not assigned"}</TableCell>
                    <TableCell className="pr-4">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        course.status === "published"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                          : course.status === "archived"
                            ? "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}>
                        {course.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

    </div>
  );
};

export default AdminDashboard;

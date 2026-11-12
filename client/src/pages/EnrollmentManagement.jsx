
import { useEffect, useState } from "react";
import api from "../api/axios";

const EnrollmentManagement = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Retrieve enrollments from the backend
  useEffect(() => {
    let isMounted = true;

    const fetchEnrollments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/enrollments", {
          params: {
            search: search.trim(),
            status,
          },
        });

        if (isMounted) {
          setEnrollments(response.data.enrollments || []);
        }
      } catch (err) {
        console.error("Unable to retrieve enrollments:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to retrieve enrollments."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchEnrollments, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [search, status, retryCount]);

  // Format enrollment date
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString();
  };

  // Count enrollments by status in the current result set
  const activeCount = enrollments.filter(
    (item) => item.status === "active"
  ).length;

  const completedCount = enrollments.filter(
    (item) => item.status === "completed"
  ).length;

  const withdrawnCount = enrollments.filter(
    (item) => item.status === "withdrawn"
  ).length;

  const getStatusStyle = (enrollmentStatus) => {
    switch (enrollmentStatus) {
      case "active":
        return "bg-green-100 text-green-700";

      case "completed":
        return "bg-blue-100 text-blue-700";

      case "withdrawn":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <header>
        <p className="text-sm font-semibold text-orange-600">
          ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Enrollment Management
        </h1>

        <p className="mt-2 text-slate-500">
          Monitor students enrolled in courses across ClassEnroll.
        </p>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Matching Enrollments
          </p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? "..." : enrollments.length}
          </h2>
        </div>

        <div className="rounded-xl border border-green-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Active
          </p>
          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {loading ? "..." : activeCount}
          </h2>
        </div>

        <div className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Completed
          </p>
          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {loading ? "..." : completedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-red-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Withdrawn
          </p>
          <h2 className="mt-3 text-3xl font-bold text-red-600">
            {loading ? "..." : withdrawnCount}
          </h2>
        </div>

      </section>

      {/* Enrollment list */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        {/* Search and filter */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Course Enrollments
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View students, courses, and enrollment statuses.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or course..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 sm:w-64"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="withdrawn">Withdrawn</option>
            </select>

          </div>

        </div>

        {/* Error state */}
        {error && (
          <div className="mb-5 flex flex-col gap-3 rounded-lg bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => setRetryCount((previous) => previous + 1)}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="py-8 text-center text-slate-500">
            Loading enrollments...
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && enrollments.length === 0 && (
          <div className="py-8 text-center">
            <p className="font-medium text-slate-700">
              No enrollments found.
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        )}

        {/* Enrollment table */}
        {!loading && !error && enrollments.length > 0 && (
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Enrollment Date</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {enrollments.map((enrollment) => (
                  <tr
                    key={enrollment._id}
                    className="border-b border-slate-100 hover:bg-orange-50/40"
                  >

                    <td className="py-4 pr-4">
                      <p className="font-semibold text-slate-800">
                        {enrollment.student?.name || "Unknown student"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {enrollment.student?.email || "No email available"}
                      </p>
                    </td>

                    <td className="py-4 pr-4">
                      <p className="font-semibold text-slate-800">
                        {enrollment.course?.title || "Course unavailable"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {enrollment.course?.code || ""}
                      </p>
                    </td>

                    <td className="py-4 pr-4 text-slate-600">
                      {formatDate(enrollment.enrolledAt)}
                    </td>

                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(enrollment.status)}`}
                      >
                        {enrollment.status}
                      </span>
                    </td>

                    <td className="py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedEnrollment(enrollment)}
                        className="font-semibold text-orange-600 hover:text-orange-800"
                      >
                        View
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

      {/* Enrollment details modal */}
      {selectedEnrollment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedEnrollment(null)}
        >

          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Enrollment Information
              </h2>

              <button
                type="button"
                onClick={() => setSelectedEnrollment(null)}
                className="text-xl text-slate-500 hover:text-red-600"
                aria-label="Close enrollment details"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">

              <div>
                <p className="text-sm text-slate-500">Student Name</p>
                <p className="font-semibold text-slate-900">
                  {selectedEnrollment.student?.name || "Unknown student"}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Student Email</p>
                <p className="break-all font-semibold text-slate-900">
                  {selectedEnrollment.student?.email || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Course</p>
                <p className="font-semibold text-slate-900">
                  {selectedEnrollment.course?.title || "Course unavailable"}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Course Code</p>
                <p className="font-semibold text-slate-900">
                  {selectedEnrollment.course?.code || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Enrollment Date</p>
                <p className="font-semibold text-slate-900">
                  {formatDate(selectedEnrollment.enrolledAt)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Status</p>
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(selectedEnrollment.status)}`}
                >
                  {selectedEnrollment.status}
                </span>
              </div>

            </div>

            <button
              type="button"
              onClick={() => setSelectedEnrollment(null)}
              className="mt-7 w-full rounded-lg bg-orange-500 py-3 font-semibold text-white transition hover:bg-orange-600"
            >
              Close
            </button>

          </div>

        </div>
      )}

    </div>
  );
};

export default EnrollmentManagement;

import { useEffect, useState } from "react";
import api from "../api/axios";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../components/ui/Table";
import { Modal } from "../components/ui/Modal";

const EnrollmentManagement = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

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

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString();
  };

  const activeCount = enrollments.filter(
    (item) => item.status === "active"
  ).length;

  const completedCount = enrollments.filter(
    (item) => item.status === "completed"
  ).length;

  const withdrawnCount = enrollments.filter(
    (item) => item.status === "withdrawn"
  ).length;

  const getStatusVariant = (enrollmentStatus) => {
    switch (enrollmentStatus) {
      case "active":
        return "active";
      case "completed":
        return "completed";
      case "withdrawn":
        return "withdrawn";
      default:
        return "default";
    }
  };

  return (
    <div className="page-container space-y-8">

      {/* Page heading */}
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
          Administration
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Enrollment Management
        </h1>

        <p className="text-slate-500 dark:text-slate-400">
          Monitor students enrolled in courses across ClassEnroll.
        </p>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Matching Enrollments
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
            {loading ? "..." : enrollments.length}
          </h2>
        </Card>

        <Card className="p-5 border-emerald-200">
          <p className="text-sm text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
            Active
          </p>
          <h2 className="mt-2 text-3xl font-bold text-emerald-500">
            {loading ? "..." : activeCount}
          </h2>
        </Card>

        <Card className="p-5 border-blue-200">
          <p className="text-sm text-blue-700 dark:text-blue-300 uppercase tracking-wider">
            Completed
          </p>
          <h2 className="mt-2 text-3xl font-bold text-blue-500">
            {loading ? "..." : completedCount}
          </h2>
        </Card>

        <Card className="p-5 border-red-200">
          <p className="text-sm text-red-700 dark:text-red-300 uppercase tracking-wider">
            Withdrawn
          </p>
          <h2 className="mt-2 text-3xl font-bold text-red-500">
            {loading ? "..." : withdrawnCount}
          </h2>
        </Card>
      </section>

      {/* Enrollment list */}
      <Card className="p-5 space-y-4">

        {/* Search and filter */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Course Enrollments
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              View students, courses, and enrollment statuses.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              id="search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or course..."
              className="w-full sm:w-64"
            />

            <Select
              id="statusFilter"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={[
                { value: "", label: "All statuses" },
                { value: "active", label: "Active" },
                { value: "completed", label: "Completed" },
                { value: "withdrawn", label: "Withdrawn" },
              ]}
              className="w-full sm:w-auto"
            />

          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/30 dark:bg-red-900/10">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>

            <button
              type="button"
              onClick={() => setRetryCount((previous) => previous + 1)}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="py-8 text-center">
            <div className="inline-block animate-pulse rounded-full h-8 w-8 bg-orange-500 mb-3" />
            <p className="text-slate-500">Loading enrollments...</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && enrollments.length === 0 && (
          <div className="py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <p className="font-medium text-slate-700 dark:text-slate-300">
              No enrollments found.
            </p>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Try changing your search or status filter.
            </p>
          </div>
        )}

        {/* Enrollment table */}
        {!loading && !error && enrollments.length > 0 && (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableCell className="pr-4">Student</TableCell>
                <TableCell className="pr-4">Course</TableCell>
                <TableCell className="pr-4">Enrollment Date</TableCell>
                <TableCell className="pr-4">Status</TableCell>
                <TableCell>Action</TableCell>
              </TableHeader>
              <TableBody>
                {enrollments.map((enrollment) => (
                  <TableRow key={enrollment._id}>
                    <td className="py-4 pr-4 text-slate-600 dark:text-slate-400">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {enrollment.student?.name || "Unknown student"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {enrollment.student?.email || "No email available"}
                      </p>
                    </td>

                    <td className="py-4 pr-4 text-slate-600 dark:text-slate-400">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {enrollment.course?.title || "Course unavailable"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {enrollment.course?.code || ""}
                      </p>
                    </td>

                    <td className="py-4 pr-4 text-slate-600 dark:text-slate-400">
                      {formatDate(enrollment.enrolledAt)}
                    </td>

                    <td className="py-4 pr-4">
                      <Badge variant={getStatusVariant(enrollment.status)}>
                        {enrollment.status}
                      </Badge>
                    </td>

                    <td className="py-4 pr-4">
                      <button
                        type="button"
                        onClick={() => setSelectedEnrollment(enrollment)}
                        className="text-orange-600 hover:text-orange-700 font-medium text-sm transition dark:text-orange-400 dark:hover:text-orange-300"
                      >
                        View
                      </button>
                    </td>

                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

      </Card>

      {/* Enrollment details modal */}
      {selectedEnrollment && (
        <Modal
          isOpen={selectedEnrollment !== null}
          onClose={() => setSelectedEnrollment(null)}
          title="Enrollment Information"
          className="max-w-lg"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  Student Name
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100 break-all">
                  {selectedEnrollment.student?.name || "Unknown student"}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  Student Email
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100 break-all">
                  {selectedEnrollment.student?.email || "Not available"}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  Course
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {selectedEnrollment.course?.title || "Course unavailable"}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  Course Code
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {selectedEnrollment.course?.code || "Not available"}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  Enrollment Date
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {formatDate(selectedEnrollment.enrolledAt)}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  Status
                </p>
                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  getStatusVariant(selectedEnrollment.status) === "active"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                    : getStatusVariant(selectedEnrollment.status) === "completed"
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                      : getStatusVariant(selectedEnrollment.status) === "withdrawn"
                        ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}>
                  {selectedEnrollment.status}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedEnrollment(null)}
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-3 font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:from-orange-600 hover:to-amber-600"
            >
              Close
            </button>
          </div>
        </Modal>
      )}

    </div>
  );
};

export default EnrollmentManagement;

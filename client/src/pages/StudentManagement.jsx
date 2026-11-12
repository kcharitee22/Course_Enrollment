
import { useEffect, useState } from "react";
import api from "../api/axios";

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deletingStudentId, setDeletingStudentId] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // Retrieve students from the backend
  useEffect(() => {
    let isMounted = true;

    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/auth/students", {
          params: { search: search.trim() },
        });

        if (isMounted) {
          setStudents(response.data.students || []);
        }
      } catch (err) {
        console.error("Unable to retrieve students:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to retrieve students. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Wait briefly after typing before making another request
    const timer = setTimeout(fetchStudents, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [search, retryCount]);

  // Format registration date
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString();
  };

  // Retry fetching students
  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Permanently delete ${student.name}'s account and their enrollments and progress? They will need a different email address to create another account.`
    );

    if (!confirmed) return;

    setDeletingStudentId(student._id);
    setError("");
    setMessage("");

    try {
      const response = await api.delete(`/students/${student._id}`);
      setMessage(response.data.message);
      setStudents((current) =>
        current.filter((item) => item._id !== student._id)
      );
      setSelectedStudent(null);
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message ||
          "Unable to delete the student account."
      );
    } finally {
      setDeletingStudentId(null);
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
          Student Management
        </h1>

        <p className="mt-2 text-slate-500">
          View and manage registered student information.
        </p>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">
            Total Registered Students
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? "..." : students.length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">
            Search Results
          </p>

          <h2 className="mt-3 text-3xl font-bold text-orange-600">
            {loading ? "..." : students.length}
          </h2>
        </div>

      </section>

      {/* Student list */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Registered Students
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Students who have created ClassEnroll accounts.
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 md:w-72"
          />

        </div>

        {/* Error message */}
        {message && (
          <div
            role="status"
            className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700"
          >
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 flex flex-col gap-3 rounded-lg bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="py-8 text-center text-slate-500">
            Loading students...
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && students.length === 0 && (
          <div className="py-8 text-center">
            <p className="font-medium text-slate-700">
              {search.trim()
                ? "No students match your search."
                : "No students have registered yet."}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              {search.trim()
                ? "Try another name or email address."
                : "Registered students will appear here."}
            </p>
          </div>
        )}

        {/* Students table */}
        {!loading && !error && students.length > 0 && (
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Email Address</th>
                  <th className="py-3 pr-4">Registration Date</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr
                    key={student._id}
                    className="border-b border-slate-100 hover:bg-orange-50/40"
                  >

                    <td className="py-4 pr-4 font-semibold text-slate-800">
                      {student.name || "Unknown"}
                    </td>

                    <td className="py-4 pr-4 text-slate-600">
                      {student.email || "Not available"}
                    </td>

                    <td className="py-4 pr-4 text-slate-600">
                      {formatDate(student.createdAt)}
                    </td>

                    <td className="py-4 pr-4">
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold capitalize text-orange-700">
                        {student.role || "student"}
                      </span>
                    </td>

                    <td className="py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(student)}
                        className="mr-4 font-semibold text-orange-600 hover:text-orange-800"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(student)}
                        disabled={deletingStudentId === student._id}
                        className="font-semibold text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {deletingStudentId === student._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

      {/* Student details modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedStudent(null)}
        >

          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-xl font-bold text-slate-900">
                Student Information
              </h2>

              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="text-xl text-slate-500 hover:text-red-600"
                aria-label="Close student details"
              >
                ✕
              </button>

            </div>

            <div className="space-y-4">

              <div>
                <p className="text-sm text-slate-500">Full Name</p>
                <p className="font-semibold text-slate-900">
                  {selectedStudent.name || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Email Address</p>
                <p className="break-all font-semibold text-slate-900">
                  {selectedStudent.email || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Account Role</p>
                <p className="font-semibold capitalize text-slate-900">
                  {selectedStudent.role || "student"}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Registered On</p>
                <p className="font-semibold text-slate-900">
                  {formatDate(selectedStudent.createdAt)}
                </p>
              </div>

            </div>

            <button
              type="button"
              onClick={() => setSelectedStudent(null)}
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

export default StudentManagement;

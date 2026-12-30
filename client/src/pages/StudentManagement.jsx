import { useEffect, useState } from "react";
import api from "../api/axios";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../components/ui/Table";
import { Modal } from "../components/ui/Modal";

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deletingStudentId, setDeletingStudentId] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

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

    const timer = setTimeout(fetchStudents, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [search, retryCount]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString();
  };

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
    <div className="page-container space-y-8">

      {/* Page heading */}
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
          Administration
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Student Management
        </h1>

        <p className="text-slate-500 dark:text-slate-400">
          View and manage registered student information.
        </p>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Total Registered Students
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
            {loading ? "..." : students.length}
          </h2>
        </Card>

        <Card className="p-5 border-orange-200">
          <p className="text-sm text-orange-700 dark:text-orange-300 uppercase tracking-wider">
            Search Results
          </p>
          <h2 className="mt-2 text-3xl font-bold text-orange-500">
            {loading ? "..." : students.length}
          </h2>
        </Card>
      </section>

      {/* Student list */}
      <Card className="p-5 space-y-4">

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Registered Students
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Students who have created ClassEnroll accounts.
            </p>
          </div>

          <Input
            id="search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full md:w-72"
          />

        </div>

        {/* Success message */}
        {message && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow-sm dark:border-emerald-900/30 dark:bg-emerald-900/10 dark:text-emerald-300"
          >
            {message}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/30 dark:bg-red-900/10">
            <p className="text-sm text-red-700 dark:text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRetry}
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
            <p className="text-slate-500">Loading students...</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && students.length === 0 && (
          <div className="py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>
            </div>
            <p className="font-medium text-slate-700 dark:text-slate-300">
              {search.trim()
                ? "No students match your search."
                : "No students have registered yet."}
            </p>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {search.trim()
                ? "Try another name or email address."
                : "Registered students will appear here."}
            </p>
          </div>
        )}

        {/* Students table */}
        {!loading && !error && students.length > 0 && (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableCell className="pr-4">Student</TableCell>
                <TableCell className="pr-4">Email Address</TableCell>
                <TableCell className="pr-4">Registration Date</TableCell>
                <TableCell className="pr-4">Role</TableCell>
                <TableCell>Action</TableCell>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student._id}>
                    <TableCell className="font-semibold text-slate-800 dark:text-slate-100 pr-4">
                      {student.name || "Unknown"}
                    </TableCell>

                    <TableCell className="text-slate-600 dark:text-slate-400 pr-4 break-all">
                      {student.email || "Not available"}
                    </TableCell>

                    <TableCell className="text-slate-600 dark:text-slate-400 pr-4">
                      {formatDate(student.createdAt)}
                    </TableCell>

                    <TableCell className="pr-4">
                      <Badge variant="default">
                        {student.role || "student"}
                      </Badge>
                    </TableCell>

                    <TableCell className="pr-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(student)}
                          className="text-orange-600 hover:text-orange-700 font-medium text-sm transition dark:text-orange-400 dark:hover:text-orange-300"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(student)}
                          disabled={deletingStudentId === student._id}
                          className="text-red-600 hover:text-red-700 font-medium text-sm transition disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400 dark:hover:text-red-300"
                        >
                          {deletingStudentId === student._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </TableCell>

                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

      </Card>

      {/* Student details modal */}
      {selectedStudent && (
        <Modal
          isOpen={selectedStudent !== null}
          onClose={() => setSelectedStudent(null)}
          title="Student Information"
          className="max-w-lg"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-500 text-lg font-bold text-white">
                {selectedStudent.name?.trim().charAt(0).toUpperCase() || "U"}
              </span>
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {selectedStudent.name || "Unknown"}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {selectedStudent.email || "Not available"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  Account Role
                </p>
                <p className="mt-1 font-semibold capitalize text-slate-900 dark:text-slate-100">
                  {selectedStudent.role || "student"}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  Registered On
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {formatDate(selectedStudent.createdAt)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedStudent(null)}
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

export default StudentManagement;

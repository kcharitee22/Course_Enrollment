import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Select } from "../components/ui/Select";
import { Badge } from "../components/ui/Badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../components/ui/Table";
import { Modal } from "../components/ui/Modal";
import {
  BookOpen,
  Code2,
  FileText,
  GraduationCap,
  Lightbulb,
  List,
  Plus,
  Tags,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";

const emptyForm = {
  title: "",
  code: "",
  introduction: "",
  description: "",
  concepts: "",
  instructor: "",
  capacity: 30,
  status: "published",
};

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/courses");
      setCourses(response.data.courses ?? []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to retrieve courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadCourses = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get("/courses");
        if (active) {
          setCourses(response.data.courses ?? []);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError.response?.data?.message ||
            "Unable to retrieve courses."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCourses();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleEdit = (course) => {
    setEditingId(course._id);

    setFormData({
      title: course.title || "",
      code: course.code || "",
      introduction: course.introduction || "",
      description: course.description || "",
      concepts: (course.concepts || []).join(", "),
      instructor: course.instructor || "",
      capacity: course.capacity ?? 30,
      status: course.status || "draft",
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const courseData = {
        ...formData,
        capacity: Number(formData.capacity),
        concepts: formData.concepts
          .split(",")
          .map((concept) => concept.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await api.patch(
          `/courses/${editingId}`,
          courseData
        );

        setMessage("Course updated successfully.");
      } else {
        await api.post("/courses", courseData);

        setMessage("Course created successfully.");
      }

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);

      await fetchCourses();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to save course."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (courseId) => {
    const confirmed = window.confirm(
      "Permanently delete this course, including its modules, lessons, enrollments, and student progress? This cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(courseId);
    setError("");
    setMessage("");

    try {
      await api.delete(`/courses/${courseId}`);

      setMessage("Course and all related data deleted successfully.");

      await fetchCourses();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to delete course."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  return (
    <div className="page-container space-y-8">

      {/* Course form modal */}
      {showForm && (
        <Modal
          isOpen={showForm}
          onClose={closeForm}
          title={editingId ? "Edit Course" : "Create New Course"}
          wide
          className="admin-editor-modal"
          titleIcon={<GraduationCap className="h-10 w-10 text-sky-500" aria-hidden="true" />}
        >
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">

              <div>
                <label htmlFor="title" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <BookOpen className="h-5 w-5 text-sky-500" aria-hidden="true" />
                  Course Title
                </label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Enter course title"
                />
              </div>

              <div>
                <label htmlFor="code" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <Code2 className="h-5 w-5 text-sky-500" aria-hidden="true" />
                  Course Code
                </label>
                <Input
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  required
                  placeholder="e.g. WEB101"
                />
              </div>

              <div>
                <label htmlFor="instructor" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <UserRound className="h-5 w-5 text-sky-500" aria-hidden="true" />
                  Instructor
                </label>
                <Input
                  id="instructor"
                  name="instructor"
                  value={formData.instructor}
                  onChange={handleChange}
                  placeholder="Instructor name"
                />
              </div>

              <div>
                <label htmlFor="capacity" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <UsersRound className="h-5 w-5 text-sky-500" aria-hidden="true" />
                  Student Capacity
                </label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={handleChange}
                  min="1"
                  required
                  placeholder="30"
                />
              </div>

            </div>

            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-4 md:grid-cols-2">
            <div>
              <label htmlFor="introduction" className="mb-2 flex items-center gap-4 text-base font-semibold">
                <List className="h-5 w-5 text-sky-500" aria-hidden="true" />
                Introduction
              </label>
              <Textarea
                id="introduction"
                name="introduction"
                value={formData.introduction}
                onChange={handleChange}
                required
                rows="2"
                placeholder="Brief introduction to the course"
              />
            </div>

            <div>
              <label htmlFor="description" className="mb-2 flex items-center gap-4 text-base font-semibold">
                <FileText className="h-5 w-5 text-sky-500" aria-hidden="true" />
                Description
              </label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="2"
                placeholder="Explain what students will learn..."
              />
            </div>

            <div>
              <label htmlFor="concepts" className="mb-2 flex items-center gap-4 text-base font-semibold">
                <Lightbulb className="h-5 w-5 text-sky-500" aria-hidden="true" />
                Concepts
              </label>
              <Textarea
                id="concepts"
                name="concepts"
                value={formData.concepts}
                onChange={handleChange}
                rows="1"
                placeholder="HTML, CSS, JavaScript (separate with commas)"
              />
              <p className="mt-1 text-xs text-slate-400">
                Separate each concept with a comma.
              </p>
            </div>

            <div>
              <label htmlFor="status" className="mb-2 flex items-center gap-4 text-base font-semibold">
                <Tags className="h-5 w-5 text-sky-500" aria-hidden="true" />
                Course Status
              </label>
              <Select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                options={[
                  { value: "draft", label: "Draft" },
                  { value: "published", label: "Published" },
                  ...(editingId ? [{ value: "archived", label: "Archived" }] : []),
                ]}
              />
              {!editingId && (
                <p className="mt-2 text-xs text-slate-400">
                  Published courses are immediately visible to students for enrollment.
                </p>
              )}
            </div>

            </div>

            <div className="flex flex-wrap gap-4 border-t border-slate-200 pt-4 dark:border-slate-700">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-3 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-950/40 transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? null : <Plus className="h-5 w-5" aria-hidden="true" />}
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Course"
                    : "Create Course"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="inline-flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
                Cancel
              </button>
            </div>

          </form>
        </Modal>
      )}

      {/* Messages */}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-800 shadow-sm dark:border-emerald-900/30 dark:bg-emerald-900/10 dark:text-emerald-300">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 shadow-sm dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Page Header */}
      <header className="relative overflow-hidden rounded-3xl hero-gradient px-6 py-8 text-white shadow-xl shadow-slate-900/10">
        <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>
            <Link
              to="/admin"
              className="text-orange-300 text-sm hover:text-orange-200 transition"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Course Management
            </h1>

            <p className="text-slate-300 text-sm mt-1">
              Create and manage your learning courses.
            </p>
          </div>

          <button
            onClick={handleCreate}
            className="relative rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition-all hover:-translate-y-0.5 hover:shadow-orange-500/30"
          >
            + Create Course
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-7xl">

        {/* Course List */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div className="px-6 py-6 border-b border-slate-200/60 dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  All Courses
                </h2>
                <p className="text-slate-500 text-sm mt-1 dark:text-slate-400">
                  {courses.length} course(s) found.
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-pulse rounded-full h-8 w-8 bg-orange-500 mb-3" />
              <p className="text-slate-500">Loading courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="p-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 8.068 9.246 9.141 7 10c-2.257.86-3.527 2.127-3.527 3.527 0 1.401 1.27 2.53 2.827 3.141 1.557.602 3.176.773 4.722.773 1.545 0 3.165-.171 4.722-.773 1.557-.602 2.827-1.74 2.827-3.141 0-1.4-1.27-2.667-3.527-3.527.549-0.857 1.454-1.58 2.438-1.952M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /></svg>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                No courses available yet.
              </h3>
              <button
                onClick={handleCreate}
                className="mt-4 inline-block rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-orange-500/30"
              >
                Create your first course
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableCell className="px-5 py-4">Course</TableCell>
                  <TableCell className="px-5 py-4">Code</TableCell>
                  <TableCell className="px-5 py-4">Instructor</TableCell>
                  <TableCell className="px-5 py-4">Status</TableCell>
                  <TableCell className="px-5 py-4">Actions</TableCell>
                </TableHeader>
                <TableBody>
                  {courses.map((course) => (
                    <TableRow key={course._id}>
                      <TableCell className="px-5 py-5 font-semibold text-slate-800 dark:text-slate-100">{course.title}</TableCell>
                      <TableCell className="px-5 py-5 text-slate-600 dark:text-slate-400">{course.code}</TableCell>
                      <TableCell className="px-5 py-5 text-slate-600 dark:text-slate-400">{course.instructor || "Not assigned"}</TableCell>
                      <TableCell className="px-5 py-5">
                        <Badge
                          variant={course.status === "published" ? "published" : course.status === "archived" ? "archived" : "draft"}
                        >
                          {course.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-5 py-5">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(course)}
                            className="text-orange-600 hover:text-orange-700 font-medium text-sm transition dark:text-orange-400 dark:hover:text-orange-300"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(course._id)}
                            disabled={deletingId === course._id}
                            className="text-red-600 hover:text-red-700 font-medium text-sm transition disabled:opacity-60 disabled:cursor-not-allowed dark:text-red-400 dark:hover:text-red-300"
                          >
                            {deletingId === course._id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>

      </main>

    </div>
  );
};

export default CourseManagement;

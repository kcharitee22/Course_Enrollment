
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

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

  // Retrieve courses from MongoDB through Express.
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

  // Update form values when the administrator types.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Prepare the form for creating a course.
  const handleCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Prepare the form for editing an existing course.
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

  // Create or update a course.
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

  // Permanently delete a course and its related student data.
  const handleDelete = async (courseId) => {
    const confirmed = window.confirm(
      "Permanently delete this course, including its modules, lessons, enrollments, and student progress? This cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/courses/${courseId}`);

      setMessage("Course and all related data deleted successfully.");

      await fetchCourses();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to delete course."
      );
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Page Header */}
      <header className="bg-slate-950 text-white px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>
            <Link
              to="/admin"
              className="text-orange-400 text-sm hover:text-orange-300"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold mt-2">
              Course Management
            </h1>

            <p className="text-slate-400 text-sm mt-1">
              Create and manage your learning courses.
            </p>
          </div>

          <button
            onClick={handleCreate}
            className="bg-orange-500 hover:bg-orange-600 px-5 py-3 rounded-lg font-semibold transition"
          >
            + Create Course
          </button>

        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">

        {/* Messages */}
        {message && (
          <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-5">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* Course Form */}
        {showForm && (
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                {editingId ? "Edit Course" : "Create New Course"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                className="text-slate-500 hover:text-red-600 text-xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Course Title
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter course title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Course Code
                  </label>

                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g. WEB101"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Instructor
                  </label>

                  <input
                    type="text"
                    name="instructor"
                    value={formData.instructor}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Instructor name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Student Capacity
                  </label>

                  <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Introduction
                </label>

                <textarea
                  name="introduction"
                  value={formData.introduction}
                  onChange={handleChange}
                  required
                  rows="2"
                  className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Brief introduction to the course"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows="4"
                  className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Explain what students will learn..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Concepts
                </label>

                <textarea
                  name="concepts"
                  value={formData.concepts}
                  onChange={handleChange}
                  rows="3"
                  className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="HTML, CSS, JavaScript (separate with commas)"
                />

                <p className="text-xs text-slate-500 mt-1">
                  Separate each concept with a comma.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Course Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-lg p-3 bg-white"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  {editingId && (
                    <option value="archived">Archived</option>
                  )}
                </select>
                {!editingId && (
                  <p className="mt-2 text-xs text-slate-500">
                    Published courses are immediately visible to students for enrollment.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-3">

                <button
                  type="submit"
                  disabled={saving}
                  className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-semibold"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Course"
                      : "Create Course"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-6 py-3 rounded-lg font-semibold"
                >
                  Cancel
                </button>

              </div>

            </form>
          </section>
        )}

        {/* Course List */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">

          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              All Courses
            </h2>

            <p className="text-slate-500 text-sm mt-1">
              {courses.length} course(s) found.
            </p>
          </div>

          {loading ? (
            <p className="text-slate-500 py-6">
              Loading courses...
            </p>
          ) : courses.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-4">
                No courses available yet.
              </p>

              <button
                onClick={handleCreate}
                className="text-orange-600 font-semibold hover:underline"
              >
                Create your first course
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-sm">
                    <th className="py-3 pr-4">Course</th>
                    <th className="py-3 pr-4">Code</th>
                    <th className="py-3 pr-4">Instructor</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Actions</th>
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

                      <td className="py-4 pr-4">
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full ${
                            course.status === "published"
                              ? "bg-green-100 text-green-700"
                              : course.status === "archived"
                                ? "bg-slate-200 text-slate-600"
                                : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {course.status}
                        </span>
                      </td>

                      <td className="py-4">
                        <div className="flex gap-3">

                          <button
                            onClick={() => handleEdit(course)}
                            className="text-blue-600 hover:text-blue-800 font-semibold text-sm"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(course._id)}
                            className="text-red-600 hover:text-red-800 font-semibold text-sm"
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </section>

      </main>
    </div>
  );
};

export default CourseManagement;

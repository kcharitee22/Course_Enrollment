
import { useEffect, useState } from "react";
import api from "../api/axios";

const ModuleManagement = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");

  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingModule, setEditingModule] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    order: 1,
    status: "published",
  });

  // 1. Get all courses from the database
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get("/courses");
        const courseList = response.data.courses || [];

        setCourses(courseList);

        if (courseList.length > 0) {
          setSelectedCourse(courseList[0]._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load courses."
        );
      }
    };

    fetchCourses();
  }, []);

  // 2. Get modules whenever the selected course changes
  useEffect(() => {
    if (!selectedCourse) {
      return;
    }

    const fetchModules = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          `/modules/courses/${selectedCourse}/modules`
        );

        setModules(response.data.modules || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load modules."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchModules();
  }, [selectedCourse]);

  // 3. Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // 4. Reset the form
  const resetForm = () => {
    setEditingModule(null);

    setForm({
      title: "",
      description: "",
      order: modules.length + 1,
      status: "published",
    });
  };

  // 5. Create or update a module
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedCourse) {
      setError("Please select a course first.");
      return;
    }

    const payload = {
      ...form,
      order: Number(form.order),
    };

    setSaving(true);

    try {
      if (editingModule) {
        await api.patch(
          `/modules/${editingModule._id}`,
          payload
        );

        setSuccess("Module updated successfully.");
      } else {
        await api.post(
          `/modules/courses/${selectedCourse}/modules`,
          payload
        );

        setSuccess("Module created successfully.");
      }

      const response = await api.get(
        `/modules/courses/${selectedCourse}/modules`
      );

      setModules(response.data.modules || []);
      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save module."
      );
    } finally {
      setSaving(false);
    }
  };

  // 6. Load a module into the form for editing
  const handleEdit = (module) => {
    setEditingModule(module);

    setForm({
      title: module.title,
      description: module.description || "",
      order: module.order,
      status: module.status,
    });

    setError("");
    setSuccess("");
  };

  // 7. Permanently delete a module and its lessons.
  const handleDelete = async (moduleId) => {
    const confirmed = window.confirm(
      "Permanently delete this module, all of its lessons, and related student progress? This cannot be undone."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/modules/${moduleId}`);

      const response = await api.get(
        `/modules/courses/${selectedCourse}/modules`
      );

      setModules(response.data.modules || []);
      setSuccess(
        "Module, its lessons, and related student progress deleted successfully."
      );

      if (editingModule?._id === moduleId) {
        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete module."
      );
    }
  };

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <header>
        <p className="text-sm font-semibold text-orange-600">
          ADMINISTRATION
        </p>

        <h1 className="text-3xl font-bold text-slate-900 mt-2">
          Module Management
        </h1>

        <p className="text-slate-500 mt-2">
          Organize the learning modules inside your courses.
        </p>
      </header>

      {/* Notifications */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg">
          {success}
        </div>
      )}

      {/* Course selection */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <label className="block font-semibold text-slate-700 mb-2">
          Select a course
        </label>

        <select
          value={selectedCourse}
          onChange={(e) => {
            setSelectedCourse(e.target.value);
            setModules([]);
            resetForm();
            setSuccess("");
          }}
          className="w-full md:w-1/2 border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="">Choose a course</option>

          {courses.map((course) => (
            <option key={course._id} value={course._id}>
              {course.title}
            </option>
          ))}
        </select>

        {courses.length === 0 && (
          <p className="text-sm text-slate-500 mt-3">
            No courses found. Create a course before adding modules.
          </p>
        )}
      </section>

      {/* Module form */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            {editingModule ? "Edit Module" : "Create New Module"}
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            {editingModule
              ? "Update the information for this module."
              : "Add a new learning module to the selected course."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Module Title
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Introduction to React"
              required
              disabled={!selectedCourse}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what students will learn..."
              rows="4"
              disabled={!selectedCourse}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Module Order
              </label>

              <input
                type="number"
                name="order"
                min="1"
                step="1"
                value={form.order}
                onChange={handleChange}
                required
                disabled={!selectedCourse}
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Status
              </label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                disabled={!selectedCourse}
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
              <p className="mt-2 text-xs text-slate-500">
                Published modules are visible to students enrolled in this course.
              </p>
            </div>

          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={!selectedCourse || saving}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg transition disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingModule
                  ? "Update Module"
                  : "Create Module"}
            </button>

            {editingModule && (
              <button
                type="button"
                onClick={resetForm}
                className="border border-slate-300 text-slate-700 px-6 py-3 rounded-lg hover:bg-slate-100 transition"
              >
                Cancel Editing
              </button>
            )}

          </div>
        </form>
      </section>

      {/* Modules table */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">

        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Course Modules
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            All modules belonging to the selected course.
          </p>
        </div>

        {loading && (
          <p className="text-slate-500 py-6">
            Loading modules...
          </p>
        )}

        {!loading && selectedCourse && modules.length === 0 && (
          <p className="text-slate-500 py-6">
            No modules have been created for this course yet.
          </p>
        )}

        {!loading && modules.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Module</th>
                  <th className="py-3 pr-4">Description</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {modules.map((module) => (
                  <tr
                    key={module._id}
                    className="border-b border-slate-100"
                  >
                    <td className="py-4 pr-4 text-slate-600">
                      {module.order}
                    </td>

                    <td className="py-4 pr-4 font-semibold text-slate-800">
                      {module.title}
                    </td>

                    <td className="py-4 pr-4 text-slate-600 max-w-xs">
                      {module.description || "No description"}
                    </td>

                    <td className="py-4 pr-4">
                      <span className="capitalize text-sm font-semibold text-slate-600">
                        {module.status}
                      </span>
                    </td>

                    <td className="py-4">
                      <div className="flex gap-3">

                        <button
                          type="button"
                          onClick={() => handleEdit(module)}
                          className="text-orange-600 hover:text-orange-800 font-semibold"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(module._id)}
                          className="text-red-600 hover:text-red-800 font-semibold"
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
    </div>
  );
};

export default ModuleManagement;

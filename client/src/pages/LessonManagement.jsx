
import { useEffect, useState } from "react";
import api from "../api/axios";

const LessonManagement = () => {
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [lessons, setLessons] = useState([]);

  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedModule, setSelectedModule] = useState("");

  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingModules, setLoadingModules] = useState(false);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingLesson, setEditingLesson] = useState(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    videoUrl: "",
    order: 1,
    durationMinutes: 10,
    status: "published",
  });

  // 1. Load courses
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
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchCourses();
  }, []);

  // 2. Load modules when course changes
  useEffect(() => {
    if (!selectedCourse) return;

    const fetchModules = async () => {
      setLoadingModules(true);
      setError("");

      try {
        const response = await api.get(
          `/modules/courses/${selectedCourse}/modules`
        );

        const moduleList = response.data.modules || [];

        setModules(moduleList);

        if (moduleList.length > 0) {
          setSelectedModule(moduleList[0]._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load modules."
        );
      } finally {
        setLoadingModules(false);
      }
    };

    fetchModules();
  }, [selectedCourse]);

  // 3. Load lessons when module changes
  useEffect(() => {
    if (!selectedModule) return;

    const fetchLessons = async () => {
      setLoadingLessons(true);
      setError("");

      try {
        const response = await api.get(
          `/lessons/modules/${selectedModule}/lessons`
        );

        setLessons(response.data.lessons || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load lessons."
        );
      } finally {
        setLoadingLessons(false);
      }
    };

    fetchLessons();
  }, [selectedModule]);

  // 4. Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // 5. Reset form
  const resetForm = () => {
    setEditingLesson(null);

    setForm({
      title: "",
      content: "",
      videoUrl: "",
      order: lessons.length + 1,
      durationMinutes: 10,
      status: "published",
    });
  };

  // 6. Create or update lesson
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedModule) {
      setError("Please select a module first.");
      return;
    }

    const payload = {
      ...form,
      order: Number(form.order),
      durationMinutes: Number(form.durationMinutes),
      videoUrl: form.videoUrl.trim(),
    };

    setSaving(true);

    try {
      if (editingLesson) {
        const response = await api.patch(
          `/lessons/${editingLesson._id}`,
          payload
        );

        setLessons((currentLessons) =>
          currentLessons.map((lesson) =>
            lesson._id === editingLesson._id
              ? response.data.lesson
              : lesson
          )
        );
        setSuccess("Lesson updated successfully.");
      } else {
        await api.post(
          `/lessons/modules/${selectedModule}/lessons`,
          payload
        );

        const response = await api.get(
          `/lessons/modules/${selectedModule}/lessons`
        );

        setLessons(response.data.lessons || []);
        setSuccess("Lesson created successfully.");
      }

      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save lesson."
      );
    } finally {
      setSaving(false);
    }
  };

  // 7. Edit lesson
  const handleEdit = (lesson) => {
    setEditingLesson(lesson);

    setForm({
      title: lesson.title,
      content: lesson.content || "",
      videoUrl: lesson.videoUrl || "",
      order: lesson.order,
      durationMinutes: lesson.durationMinutes,
      status: lesson.status,
    });

    setError("");
    setSuccess("");
  };

  // 8. Permanently delete a lesson and its student progress.
  const handleDelete = async (lessonId) => {
    const confirmed = window.confirm(
      "Permanently delete this lesson and its student progress? This cannot be undone."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/lessons/${lessonId}`);

      const response = await api.get(
        `/lessons/modules/${selectedModule}/lessons`
      );

      setLessons(response.data.lessons || []);
      setSuccess("Lesson and its student progress deleted successfully.");

      if (editingLesson?._id === lessonId) {
        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete lesson."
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
          Lesson Management
        </h1>

        <p className="text-slate-500 mt-2">
          Create and organize learning materials for your students.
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

      {/* Course and module selection */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-5">

        <h2 className="text-xl font-bold text-slate-900">
          Choose Learning Section
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Select Course
            </label>

            <select
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setModules([]);
                setSelectedModule("");
                setLessons([]);
                setEditingLesson(null);
                setForm({
                  title: "",
                  content: "",
                  videoUrl: "",
                  order: 1,
                  durationMinutes: 10,
                  status: "published",
                });
                setError("");
                setSuccess("");
              }}
              disabled={loadingCourses}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
            >
              <option value="">Choose a course</option>

              {courses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Select Module
            </label>

            <select
              value={selectedModule}
              onChange={(e) => {
                setSelectedModule(e.target.value);
                setLessons([]);
                setEditingLesson(null);
                setForm({
                  title: "",
                  content: "",
                  videoUrl: "",
                  order: 1,
                  durationMinutes: 10,
                  status: "published",
                });
                setError("");
                setSuccess("");
              }}
              disabled={!selectedCourse || loadingModules}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
            >
              <option value="">Choose a module</option>

              {modules.map((module) => (
                <option key={module._id} value={module._id}>
                  {module.order}. {module.title}
                </option>
              ))}
            </select>
          </div>

        </div>

        {courses.length === 0 && !loadingCourses && (
          <p className="text-sm text-slate-500">
            Create a course before managing lessons.
          </p>
        )}

        {selectedCourse && modules.length === 0 && !loadingModules && (
          <p className="text-sm text-slate-500">
            This course has no modules yet. Create a module first.
          </p>
        )}

      </section>

      {/* Lesson form */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">

        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            {editingLesson ? "Edit Lesson" : "Create New Lesson"}
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Add text content and a video to help students understand the topic.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Lesson Title
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Understanding React Components"
              required
              disabled={!selectedModule}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Lesson Content
            </label>

            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              placeholder="Write the lesson explanation and learning materials here..."
              rows={8}
              disabled={!selectedModule}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
            />

            <p className="text-xs text-slate-500 mt-2">
              This is the text-based material students will read.
            </p>
          </div>

          {/* Video URL */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Video URL
            </label>

            <input
              type="url"
              name="videoUrl"
              value={form.videoUrl}
              onChange={handleChange}
              placeholder="https://www.youtube.com/watch?v=..."
              disabled={!selectedModule}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
            />

            <p className="text-xs text-slate-500 mt-2">
              Optional. Add a valid video URL if the lesson includes a video.
            </p>
          </div>

          {/* Order, duration and status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Lesson Order
              </label>

              <input
                type="number"
                name="order"
                min="0"
                step="1"
                value={form.order}
                onChange={handleChange}
                required
                disabled={!selectedModule}
                className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Duration (minutes)
              </label>

              <input
                type="number"
                name="durationMinutes"
                min="1"
                step="1"
                value={form.durationMinutes}
                onChange={handleChange}
                required
                disabled={!selectedModule}
                className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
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
                disabled={!selectedModule}
                className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
              <p className="mt-2 text-xs text-slate-500">
                Published lessons are visible to students enrolled in this course.
              </p>
            </div>

          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={!selectedModule || saving}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg transition disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingLesson
                  ? "Update Lesson"
                  : "Create Lesson"}
            </button>

            {editingLesson && (
              <button
                type="button"
                onClick={resetForm}
                className="border border-slate-300 text-slate-700 px-6 py-3 rounded-lg hover:bg-slate-100"
              >
                Cancel Editing
              </button>
            )}

          </div>

        </form>
      </section>

      {/* Lessons table */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">

        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Lessons
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Lessons belonging to the selected module.
          </p>
        </div>

        {loadingLessons && (
          <p className="text-slate-500 py-6">
            Loading lessons...
          </p>
        )}

        {!loadingLessons && selectedModule && lessons.length === 0 && (
          <p className="text-slate-500 py-6">
            No lessons have been created for this module yet.
          </p>
        )}

        {!loadingLessons && lessons.length > 0 && (
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Lesson</th>
                  <th className="py-3 pr-4">Duration</th>
                  <th className="py-3 pr-4">Video</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {lessons.map((lesson) => (
                  <tr
                    key={lesson._id}
                    className="border-b border-slate-100"
                  >
                    <td className="py-4 pr-4 text-slate-600">
                      {lesson.order}
                    </td>

                    <td className="py-4 pr-4 font-semibold text-slate-800">
                      {lesson.title}
                    </td>

                    <td className="py-4 pr-4 text-slate-600">
                      {lesson.durationMinutes} min
                    </td>

                    <td className="py-4 pr-4">
                      {lesson.videoUrl ? "Available" : "None"}
                    </td>

                    <td className="py-4 pr-4 capitalize text-sm font-semibold text-slate-600">
                      {lesson.status}
                    </td>

                    <td className="py-4">
                      <div className="flex gap-3">

                        <button
                          type="button"
                          onClick={() => handleEdit(lesson)}
                          className="text-orange-600 hover:text-orange-800 font-semibold"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(lesson._id)}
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

export default LessonManagement;

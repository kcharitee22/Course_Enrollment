import { useEffect, useState } from "react";
import { BookOpen, Clock, FileText, ListOrdered, Plus, Tags, Video, X } from "lucide-react";
import api from "../api/axios";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Select } from "../components/ui/Select";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../components/ui/Table";
import { Modal } from "../components/ui/Modal";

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
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: "",
    content: "",
    videoUrl: "",
    order: 1,
    durationMinutes: 10,
    status: "published",
  });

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setEditingLesson(null);
    setShowForm(false);

    setForm({
      title: "",
      content: "",
      videoUrl: "",
      order: lessons.length + 1,
      durationMinutes: 10,
      status: "published",
    });
  };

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

  const handleEdit = (lesson) => {
    setEditingLesson(lesson);
    setShowForm(true);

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
    <div className="page-container space-y-8">

      {/* Lesson form modal */}
      {showForm && (
        <Modal
          isOpen={showForm}
          onClose={resetForm}
          title={editingLesson ? "Edit Lesson" : "Create New Lesson"}
          titleIcon={<BookOpen className="h-10 w-10 text-sky-500" aria-hidden="true" />}
          wide
          className="admin-editor-modal admin-lesson-editor-modal"
        >
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2">
              <div>
                <label htmlFor="title" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <BookOpen className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                  Lesson Title
                </label>
                <Input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. HTML Page Structure"
                  required
                  disabled={!selectedModule}
                />
              </div>

              <div>
                <label htmlFor="videoUrl" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <Video className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                  Video URL
                </label>
                <Input
                  id="videoUrl"
                  name="videoUrl"
                  type="url"
                  value={form.videoUrl}
                  onChange={handleChange}
                  placeholder="https://www.youtube.com/watch?v=..."
                  disabled={!selectedModule}
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Optional. Add a valid video URL if the lesson includes a video.
                </p>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="content" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <FileText className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                  Lesson Content
                </label>
                <Textarea
                  id="content"
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  placeholder="Write the lesson explanation and learning materials here..."
                  rows="4"
                  disabled={!selectedModule}
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  This is the text-based material students will read.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-2 md:grid-cols-3">
                <div>
                  <label htmlFor="order" className="mb-2 flex items-center gap-4 text-base font-semibold">
                    <ListOrdered className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                    Lesson Order
                  </label>
                  <Input
                    id="order"
                    name="order"
                    type="number"
                    min="0"
                    step="1"
                    value={form.order}
                    onChange={handleChange}
                    required
                    disabled={!selectedModule}
                  />
                </div>

                <div>
                  <label htmlFor="durationMinutes" className="mb-2 flex items-center gap-4 text-base font-semibold">
                    <Clock className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                    Duration (minutes)
                  </label>
                  <Input
                    id="durationMinutes"
                    name="durationMinutes"
                    type="number"
                    min="1"
                    step="1"
                    value={form.durationMinutes}
                    onChange={handleChange}
                    required
                    disabled={!selectedModule}
                  />
                </div>

                <div>
                  <label htmlFor="status" className="mb-2 flex items-center gap-4 text-base font-semibold">
                    <Tags className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                    Lesson Status
                  </label>
                  <Select
                    id="status"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    disabled={!selectedModule}
                    options={[
                      { value: "draft", label: "Draft" },
                      { value: "published", label: "Published" },
                    ]}
                  />
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Published lessons are visible to students enrolled in this course.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
              <button
                type="submit"
                disabled={!selectedModule || saving}
                className="inline-flex items-center gap-3 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-950/40 transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? null : <Plus className="h-5 w-5" aria-hidden="true" />}
                {saving ? "Saving..." : editingLesson ? "Update Lesson" : "Create Lesson"}
              </button>

              {editingLesson && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                  Cancel Editing
                </button>
              )}
            </div>

          </form>
        </Modal>
      )}

      {/* Notifications */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 shadow-sm dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-800 shadow-sm dark:border-emerald-900/30 dark:bg-emerald-900/10 dark:text-emerald-300">
          {success}
        </div>
      )}

      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Administration
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Lesson Management
          </h1>

          <p className="text-slate-500 mt-1 dark:text-slate-400">
            Create and organize learning materials for your students.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          disabled={!selectedModule}
          className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          + Add Lesson
        </button>
      </header>

      {/* Course and module selection */}
      <Card className="p-5 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Choose Learning Section
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 dark:text-slate-300">
              Select Course
            </label>

            <Select
              id="courseSelect"
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setModules([]);
                setSelectedModule("");
                setLessons([]);
                resetForm();
                setError("");
                setSuccess("");
              }}
              disabled={loadingCourses}
              options={courses.map((course) => ({
                value: course._id,
                label: course.title,
              }))}
              placeholder="Choose a course"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 dark:text-slate-300">
              Select Module
            </label>

            <Select
              id="moduleSelect"
              value={selectedModule}
              onChange={(e) => {
                setSelectedModule(e.target.value);
                setLessons([]);
                resetForm();
                setError("");
                setSuccess("");
              }}
              disabled={!selectedCourse || loadingModules}
              options={modules.map((module) => ({
                value: module._id,
                label: `${module.order}. ${module.title}`,
              }))}
              placeholder="Choose a module"
            />
          </div>
        </div>

        {courses.length === 0 && !loadingCourses && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create a course before managing lessons.
          </p>
        )}

        {selectedCourse && modules.length === 0 && !loadingModules && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            This course has no modules yet. Create a module first.
          </p>
        )}
      </Card>

      {/* Lessons table */}
      <Card className="p-5">
        <div className="flex flex-col gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Lessons
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            Lessons belonging to the selected module.
          </p>
        </div>

        {loadingLessons && (
          <div className="mt-6 p-8 text-center">
            <div className="inline-block animate-pulse rounded-full h-8 w-8 bg-orange-500 mb-3" />
            <p className="text-slate-500">Loading lessons...</p>
          </div>
        )}

        {!loadingLessons && selectedModule && lessons.length === 0 && (
          <div className="mt-6 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12a1 1 0 11-2 0 1 1 0 012 0zm12 12c0-2.21 3.582-4 8-4s8 1.79 8 4m-8 4c-2.21 0-3.582-1.79-3.582-4m0-4c0-2.21 3.582-4 8-4s8 1.79 8 4m0-4c0-2.21 3.582-4 8-4s8 1.79 8 4m0-4c0-2.21-3.582-4 8-4s8 1.79 8 4m-12 0c0-2.21 3.582-4 8-4s8 1.79 8 4m0 0c0 2.21-3.582 4-8 4s-8-1.79-8-4m11-4a1 1 0 110-2 1 1 0 010 2z" /></svg>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No lessons have been created for this module yet.
            </p>
          </div>
        )}

        {!loadingLessons && lessons.length > 0 && (
          <div className="overflow-x-auto mt-4">
            <Table>
              <TableHeader>
                <TableCell className="pr-4">Order</TableCell>
                <TableCell className="pr-4">Lesson</TableCell>
                <TableCell className="pr-4">Duration</TableCell>
                <TableCell className="pr-4">Video</TableCell>
                <TableCell className="pr-4">Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableHeader>
              <TableBody>
                {lessons.map((lesson) => (
                  <TableRow key={lesson._id}>
                    <TableCell className="font-semibold text-slate-800 dark:text-slate-100 pr-4">{lesson.order}</TableCell>
                    <TableCell className="text-slate-800 dark:text-slate-100 pr-4">{lesson.title}</TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400 pr-4">{lesson.durationMinutes} min</TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400 pr-4">
                      {lesson.videoUrl ? "Available" : "None"}
                    </TableCell>
                    <TableCell className="pr-4">
                      <Badge variant={lesson.status === "published" ? "published" : "draft"}>
                        {lesson.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(lesson)}
                          className="text-orange-600 hover:text-orange-700 font-medium text-sm transition dark:text-orange-400 dark:hover:text-orange-300"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(lesson._id)}
                          className="text-red-600 hover:text-red-700 font-medium text-sm transition dark:text-red-400 dark:hover:text-red-300"
                        >
                          Delete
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

    </div>
  );
};

export default LessonManagement;

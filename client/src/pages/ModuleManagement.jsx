import { useEffect, useState } from "react";
import { BookOpen, FileText, Layers, ListOrdered, Plus, Tags, X } from "lucide-react";
import api from "../api/axios";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Select } from "../components/ui/Select";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../components/ui/Table";
import { Modal } from "../components/ui/Modal";

const ModuleManagement = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");

  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingModule, setEditingModule] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    order: 1,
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
      }
    };

    fetchCourses();
  }, []);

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setEditingModule(null);
    setShowForm(false);

    setForm({
      title: "",
      description: "",
      order: modules.length + 1,
      status: "published",
    });
  };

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

  const handleEdit = (module) => {
    setEditingModule(module);
    setShowForm(true);

    setForm({
      title: module.title,
      description: module.description || "",
      order: module.order,
      status: module.status,
    });

    setError("");
    setSuccess("");
  };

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
    <div className="page-container space-y-8">

      {/* Module form modal */}
      {showForm && (
        <Modal
          isOpen={showForm}
          onClose={resetForm}
          title={editingModule ? "Edit Module" : "Create New Module"}
          titleIcon={<Layers className="h-10 w-10 text-sky-500" aria-hidden="true" />}
          wide
          className="admin-editor-modal admin-module-editor-modal"
        >
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2">
              <div>
                <label htmlFor="title" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <BookOpen className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                  Module Title
                </label>
                <Input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. HTML Foundations"
                  required
                  disabled={!selectedCourse}
                />
              </div>

              <div>
                <label htmlFor="order" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <ListOrdered className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                  Module Order
                </label>
                <Input
                  id="order"
                  name="order"
                  type="number"
                  min="1"
                  step="1"
                  value={form.order}
                  onChange={handleChange}
                  required
                  disabled={!selectedCourse}
                />
              </div>

              <div>
                <label htmlFor="description" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <FileText className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                  Description
                </label>
                <Textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe what students will learn..."
                  rows="4"
                  disabled={!selectedCourse}
                />
              </div>

              <div>
                <label htmlFor="status" className="mb-2 flex items-center gap-4 text-base font-semibold">
                  <Tags className="h-5 w-5 shrink-0 text-sky-500" aria-hidden="true" />
                  Module Status
                </label>
                <Select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  disabled={!selectedCourse}
                  options={[
                    { value: "draft", label: "Draft" },
                    { value: "published", label: "Published" },
                  ]}
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Published modules are visible to students enrolled in this course.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
              <button
                type="submit"
                disabled={!selectedCourse || saving}
                className="inline-flex items-center gap-3 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-950/40 transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? null : <Plus className="h-5 w-5" aria-hidden="true" />}
                {saving ? "Saving..." : editingModule ? "Update Module" : "Create Module"}
              </button>

              {editingModule && (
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
            Module Management
          </h1>

          <p className="text-slate-500 mt-1 dark:text-slate-400">
            Organize the learning modules inside your courses.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          disabled={!selectedCourse}
          className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          + Add Module
        </button>
      </header>

      {/* Course selection */}
      <Card className="p-5">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Select a course</span>
          </div>

          <Select
            id="course"
            value={selectedCourse}
            onChange={(e) => {
              setSelectedCourse(e.target.value);
              setModules([]);
              resetForm();
              setSuccess("");
            }}
            options={courses.map((course) => ({
              value: course._id,
              label: course.title,
            }))}
            placeholder="Choose a course"
          />

          {courses.length === 0 && (
            <p className="text-sm text-slate-500 mt-2 dark:text-slate-400">
              No courses found. Create a course before adding modules.
            </p>
          )}
        </div>
      </Card>

      {/* Modules table */}
      <Card className="p-5">
        <div className="flex flex-col gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Course Modules
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            All modules belonging to the selected course.
          </p>
        </div>

        {loading && (
          <div className="mt-6 p-8 text-center">
            <div className="inline-block animate-pulse rounded-full h-8 w-8 bg-orange-500 mb-3" />
            <p className="text-slate-500">Loading modules...</p>
          </div>
        )}

        {!loading && selectedCourse && modules.length === 0 && (
          <div className="mt-6 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No modules have been created for this course yet.
            </p>
          </div>
        )}

        {!loading && modules.length > 0 && (
          <div className="overflow-x-auto mt-4">
            <Table>
              <TableHeader>
                <TableCell className="pr-4">Order</TableCell>
                <TableCell className="pr-4">Module</TableCell>
                <TableCell className="pr-4">Description</TableCell>
                <TableCell className="pr-4">Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableHeader>
              <TableBody>
                {modules.map((module) => (
                  <TableRow key={module._id}>
                    <TableCell className="font-semibold text-slate-800 dark:text-slate-100 pr-4">{module.order}</TableCell>
                    <TableCell className="text-slate-800 dark:text-slate-100 pr-4">{module.title}</TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400 max-w-xs pr-4">{module.description || "No description"}</TableCell>
                    <TableCell className="pr-4">
                      <Badge variant={module.status === "published" ? "published" : "draft"}>
                        {module.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(module)}
                          className="text-orange-600 hover:text-orange-700 font-medium text-sm transition dark:text-orange-400 dark:hover:text-orange-300"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(module._id)}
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

export default ModuleManagement;

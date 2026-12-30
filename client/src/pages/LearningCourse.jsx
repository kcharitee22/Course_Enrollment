import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import LessonVideo from "../components/LessonVideo";

const LearningCourse = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const selectedLessonIdRef = useRef("");
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [progress, setProgress] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadCourse = async () => {
      try {
        const [courseResponse, modulesResponse, progressResponse] =
          await Promise.all([
            api.get(`/courses/${courseId}`),
            api.get(`/modules/courses/${courseId}/modules`),
            api.get(`/progress/courses/${courseId}`),
          ]);

        const moduleList = modulesResponse.data.modules || [];
        const lessonResponses = await Promise.all(
          moduleList.map((module) =>
            api.get(`/lessons/modules/${module._id}/lessons`)
          ),
        );

        const modulesWithLessons = moduleList.map((module, index) => ({
          ...module,
          lessons: lessonResponses[index].data.lessons || [],
        }));
        const progressData = progressResponse.data.progress;
        const allLessons = modulesWithLessons.flatMap(
          (module) => module.lessons,
        );
        const lastLessonId = progressData.lastLesson?.id;
        const firstIncomplete = progressData.lessons.find(
          (lesson) => !lesson.completed,
        )?.lessonId;
        const initialLessonId =
          allLessons.find(
            (lesson) => lesson._id === lastLessonId,
          )?._id ||
          allLessons.find(
            (lesson) => lesson._id === firstIncomplete,
          )?._id ||
          allLessons[0]?._id ||
          "";
        const preferredLessonId = allLessons.some(
          (lesson) => lesson._id === selectedLessonIdRef.current,
        )
          ? selectedLessonIdRef.current
          : initialLessonId;

        if (cancelled) return;
        setCourse(courseResponse.data.course);
        setModules(modulesWithLessons);
        setProgress(progressData);
        setSelectedLessonId(preferredLessonId);
        selectedLessonIdRef.current = preferredLessonId;
        setError("");
      } catch (loadError) {
        if (cancelled) return;
        console.error("Course loading error:", loadError);
        setError(
          loadError.response?.data?.message ||
            "Unable to load this course. Confirm that you are enrolled and try again.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadCourse();
    window.addEventListener("focus", loadCourse);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", loadCourse);
    };
  }, [courseId]);

  const allLessons = useMemo(
    () => modules.flatMap((module) => module.lessons),
    [modules],
  );
  const selectedLesson = allLessons.find(
    (lesson) => lesson._id === selectedLessonId,
  );
  const selectedIndex = allLessons.findIndex(
    (lesson) => lesson._id === selectedLessonId,
  );
  const selectedProgress = progress?.lessons.find(
    (lesson) => lesson.lessonId === selectedLessonId,
  );
  const videoCompletionRequestedRef = useRef("");

  const selectLesson = (lessonId) => {
    selectedLessonIdRef.current = lessonId;
    setSelectedLessonId(lessonId);
  };

  const handleToggleComplete = async () => {
    if (!selectedLesson) return;

    const markingIncomplete = Boolean(selectedProgress?.completed);

    try {
      setSaving(true);
      setError("");
      setMessage("");
      if (markingIncomplete) {
        videoCompletionRequestedRef.current = "";
      }
      const response = await api.patch(
        `/progress/courses/${courseId}/lessons/${selectedLesson._id}`,
        { completed: !markingIncomplete },
      );
      setProgress(response.data.progress);
      setMessage(
        selectedProgress?.completed
          ? "Lesson marked as not complete."
          : "Lesson completed. Nice work!",
      );
    } catch (saveError) {
      console.error("Saving lesson progress failed:", saveError);
      setError(
        saveError.response?.data?.message ||
          "Unable to save lesson progress. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleVideoEnded = async () => {
    if (
      !selectedLesson ||
      selectedProgress?.completed ||
      videoCompletionRequestedRef.current === selectedLesson._id
    ) {
      return;
    }

    videoCompletionRequestedRef.current = selectedLesson._id;

    try {
      setSaving(true);
      setError("");
      setMessage("");
      const response = await api.patch(
        `/progress/courses/${courseId}/lessons/${selectedLesson._id}`,
        { completed: true },
      );
      setProgress(response.data.progress);
      setMessage("Video finished. Lesson completed. Nice work!");
    } catch (saveError) {
      videoCompletionRequestedRef.current = "";
      console.error("Saving video completion failed:", saveError);
      setError(
        saveError.response?.data?.message ||
          "Unable to save lesson completion. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 text-slate-900 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="mb-6"
        >
          <button
            type="button"
            onClick={() => navigate("/student")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700 transition"
          >
            <span aria-hidden="true">←</span> Back to my dashboard
          </button>
        </motion.div>

        {loading && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            <div className="inline-block animate-pulse rounded-full h-8 w-8 bg-orange-500 mb-3" />
            <p>Loading course materials...</p>
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800 shadow-sm dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {!loading && !error && course && (
          <>
            <motion.header
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
              className="relative mt-6 overflow-hidden rounded-[2rem] hero-gradient p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8"
            >
              <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-orange-500/15 blur-[100px]" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-lg font-black text-white">
                    CE
                  </span>
                  <p className="text-orange-400 font-semibold uppercase tracking-widest text-sm">
                    {course.code}
                  </p>
                </div>
                <h1 className="relative text-3xl font-bold tracking-tight sm:text-4xl mb-2 z-10">{course.title}</h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300 z-10">
                  {course.introduction || course.description}
                </p>
                <div className="mt-6 max-w-xl z-10">
                  <div className="flex items-center justify-between text-sm text-slate-300">
                    <span>
                      {progress?.completedLessons || 0} of{" "}
                      {progress?.totalLessons || 0} lessons complete
                    </span>
                    <span className="font-semibold">{progress?.percentage || 0}%</span>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-700/50">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500"
                      style={{ width: `${progress?.percentage || 0}%` }}
                      role="progressbar"
                      aria-label="Course progress"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress?.percentage || 0}
                    />
                  </div>
                </div>
              </div>
            </motion.header>

            {message && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, delay: 0.08 }}
                role="status"
                className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 shadow-sm dark:border-emerald-900/30 dark:bg-emerald-900/10 dark:text-emerald-300"
              >
                {message}
              </motion.div>
            )}

            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
              <motion.aside
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <h2 className="font-bold text-slate-900 dark:text-slate-100 mb-4">
                  Course contents
                </h2>
                {modules.length === 0 && (
                  <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                    No published modules are available yet.
                  </p>
                )}
                <div className="mt-4 space-y-4">
                  {modules.map((module, moduleIndex) => (
                    <section key={module._id}>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                        Module {module.order || moduleIndex + 1}
                      </h3>
                      <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
                        {module.title}
                      </p>
                      <div className="mt-2 space-y-1">
                        {module.lessons.map((lesson, lessonIndex) => {
                          const lessonProgress = progress?.lessons.find(
                            (item) => item.lessonId === lesson._id,
                          );

                          return (
                            <button
                              key={lesson._id}
                              type="button"
                              onClick={() => {
                                selectLesson(lesson._id);
                                setMessage("");
                                setError("");
                              }}
                              aria-current={
                                lesson._id === selectedLessonId
                                  ? "step"
                                  : undefined
                              }
                              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                                lesson._id === selectedLessonId
                                  ? "bg-orange-50 font-semibold text-orange-700 shadow-sm shadow-orange-500/20"
                                  : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50"
                              }`}
                            >
                              <span className={`flex h-6 w-6 items-center justify-center rounded-full shrink-0 text-xs font-bold text-center ${
                                lessonProgress?.completed
                                  ? "bg-emerald-500 text-white"
                                  : "bg-slate-200 text-slate-500"
                              }`}>
                                {lessonProgress?.completed ? "✓" : lessonIndex + 1}
                              </span>
                              <span className="min-w-0 flex-1 truncate">
                                {lesson.title}
                              </span>
                              {lesson.durationMinutes > 0 && (
                                <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
                                  {lesson.durationMinutes}m
                                </span>
                              )}
                            </button>
                          );
                        })}
                        {module.lessons.length === 0 && (
                          <p className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">
                            No published lessons.
                          </p>
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              </motion.aside>

              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.12 }}
                className="min-h-[400px] rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-8"
              >
                {!selectedLesson ? (
                  <div className="flex min-h-[300px] items-center justify-center text-center">
                    <div>
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        Lessons are not available yet
                      </h2>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Published course lessons will appear in the course contents.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                      <div>
                        <p className="text-sm font-medium text-orange-600 dark:text-orange-400">
                          Lesson {selectedIndex + 1} of {allLessons.length}
                        </p>
                        <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                          {selectedLesson.title}
                        </h2>
                        {selectedLesson.durationMinutes > 0 && (
                          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            {selectedLesson.durationMinutes} min
                          </span>
                        )}
                      </div>
                    </div>

                    {selectedLesson.videoUrl && (
                      <div className="mb-6 rounded-xl bg-black overflow-hidden shadow-lg shadow-slate-900/30">
                        <LessonVideo
                          key={selectedLesson._id}
                          videoUrl={selectedLesson.videoUrl}
                          onEnded={handleVideoEnded}
                        />
                      </div>
                    )}

                    {selectedLesson.content ? (
                      <article className="mt-6 whitespace-pre-wrap border-t border-slate-200 pt-6 text-base leading-7 text-slate-700 dark:text-slate-300 dark:border-slate-700">
                        {selectedLesson.content}
                      </article>
                    ) : (
                      <p className="mt-6 border-t border-slate-200 pt-6 text-sm text-slate-500 dark:text-slate-400 dark:border-slate-700">
                        No written lesson content was added.
                      </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => selectLesson(allLessons[selectedIndex - 1]._id)}
                        disabled={selectedIndex <= 0}
                        className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Previous lesson
                      </button>
                      <button
                        type="button"
                        onClick={handleToggleComplete}
                        disabled={saving}
                        className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 hover:-translate-y-0.5 hover:shadow-orange-500/30 disabled:cursor-not-allowed disabled:opacity-60 transition"
                      >
                        {saving
                          ? "Saving..."
                          : selectedProgress?.completed
                            ? "Mark as not complete"
                            : "Mark lesson complete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => selectLesson(allLessons[selectedIndex + 1]._id)}
                        disabled={selectedIndex < 0 || selectedIndex >= allLessons.length - 1}
                        className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Next lesson
                      </button>
                    </div>
                  </>
                )}
              </motion.section>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default LearningCourse;

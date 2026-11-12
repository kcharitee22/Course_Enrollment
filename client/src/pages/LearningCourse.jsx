import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
// JSX usage is not recognized by the base no-unused-vars rule.
// eslint-disable-next-line no-unused-vars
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
            api.get(`/lessons/modules/${module._id}/lessons`),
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
        <button
          type="button"
          onClick={() => navigate("/student")}
          className="text-sm font-semibold text-orange-600 hover:text-orange-700"
        >
          ← Back to my dashboard
        </button>

        {loading && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            Loading course materials...
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800"
          >
            {error}
          </div>
        )}

        {!loading && !error && course && (
          <>
            <header className="mt-6 rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
              <p className="text-sm font-semibold uppercase tracking-wide text-orange-400">
                {course.code}
              </p>
              <h1 className="mt-2 text-3xl font-bold">{course.title}</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
                {course.introduction || course.description}
              </p>
              <div className="mt-6 max-w-xl">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>
                    {progress?.completedLessons || 0} of{" "}
                    {progress?.totalLessons || 0} lessons complete
                  </span>
                  <span>{progress?.percentage || 0}%</span>
                </div>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700"
                  role="progressbar"
                  aria-label="Course progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress?.percentage || 0}
                >
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all"
                    style={{ width: `${progress?.percentage || 0}%` }}
                  />
                </div>
              </div>
            </header>

            {message && (
              <div
                role="status"
                className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
              >
                {message}
              </div>
            )}

            <div className="mt-6 grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
              <aside className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-bold text-slate-900">Course contents</h2>
                {modules.length === 0 && (
                  <p className="mt-4 text-sm text-slate-500">
                    No published modules are available yet.
                  </p>
                )}
                <div className="mt-4 space-y-5">
                  {modules.map((module, moduleIndex) => (
                    <section key={module._id}>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Module {module.order || moduleIndex + 1}
                      </h3>
                      <p className="mt-1 font-semibold text-slate-800">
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
                              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                                lesson._id === selectedLessonId
                                  ? "bg-orange-50 font-semibold text-orange-700"
                                  : "text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              <span className="w-5 shrink-0 text-center">
                                {lessonProgress?.completed ? "✓" : lessonIndex + 1}
                              </span>
                              <span className="min-w-0 flex-1 truncate">
                                {lesson.title}
                              </span>
                              {lesson.durationMinutes > 0 && (
                                <span className="shrink-0 text-xs text-slate-400">
                                  {lesson.durationMinutes}m
                                </span>
                              )}
                            </button>
                          );
                        })}
                        {module.lessons.length === 0 && (
                          <p className="px-3 py-2 text-sm text-slate-500">
                            No published lessons.
                          </p>
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              </aside>

              <section className="min-h-96 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
                {!selectedLesson ? (
                  <div className="flex min-h-72 items-center justify-center text-center">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Lessons are not available yet
                      </h2>
                      <p className="mt-2 text-sm text-slate-500">
                        Published course lessons will appear in the course contents.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-orange-600">
                          Lesson {selectedIndex + 1} of {allLessons.length}
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-slate-900">
                          {selectedLesson.title}
                        </h2>
                      </div>
                      {selectedLesson.durationMinutes > 0 && (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                          {selectedLesson.durationMinutes} min
                        </span>
                      )}
                    </div>

                    {selectedLesson.videoUrl && (
                      <LessonVideo
                        key={selectedLesson._id}
                        videoUrl={selectedLesson.videoUrl}
                        onEnded={handleVideoEnded}
                      />
                    )}

                    {selectedLesson.content ? (
                      <article className="mt-7 whitespace-pre-wrap border-t border-slate-200 pt-6 text-base leading-7 text-slate-700">
                        {selectedLesson.content}
                      </article>
                    ) : (
                      <p className="mt-7 border-t border-slate-200 pt-6 text-sm text-slate-500">
                        No written lesson content was added.
                      </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                      <button
                        type="button"
                        onClick={() => selectLesson(allLessons[selectedIndex - 1]._id)}
                        disabled={selectedIndex <= 0}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Previous lesson
                      </button>
                      <button
                        type="button"
                        onClick={handleToggleComplete}
                        disabled={saving}
                        className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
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
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Next lesson
                      </button>
                    </div>
                  </>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default LearningCourse;

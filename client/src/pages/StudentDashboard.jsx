import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";

const navigationItems = [
  { id: "overview", label: "Overview" },
  { id: "courses", label: "My Courses" },
  { id: "explore", label: "Explore Courses" },
];

const StudentDashboard = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [progressByCourse, setProgressByCourse] = useState({});
  const [activeSection, setActiveSection] = useState("overview");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrollingCourseId, setEnrollingCourseId] = useState(null);
  const [withdrawingEnrollmentId, setWithdrawingEnrollmentId] = useState(null);
  const [message, setMessage] = useState("");

  const loadDashboardData = useCallback(async () => {
    const [courseResponse, enrollmentResponse] = await Promise.all([
      api.get("/courses"),
      api.get("/enrollments/my"),
    ]);

    const availableCourses = courseResponse.data.courses || [];
    const studentEnrollments = enrollmentResponse.data.enrollments || [];
    const progressEntries = await Promise.all(
      studentEnrollments
        .filter(
          (enrollment) =>
            enrollment.course?._id &&
            enrollment.course.status === "published",
        )
        .map(async (enrollment) => {
          const courseId = enrollment.course._id;

          try {
            const response = await api.get(`/progress/courses/${courseId}`);
            return [courseId, { progress: response.data.progress }];
          } catch (progressError) {
            console.error(
              `Unable to load progress for course ${courseId}:`,
              progressError,
            );

            return [
              courseId,
              {
                error:
                  progressError.response?.data?.message ||
                  "Course progress is currently unavailable.",
              },
            ];
          }
        }),
    );

    return {
      courses: availableCourses,
      enrollments: studentEnrollments,
      progressByCourse: Object.fromEntries(progressEntries),
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      loadDashboardData()
        .then((data) => {
          if (cancelled) return;
          setCourses(data.courses);
          setEnrollments(data.enrollments);
          setProgressByCourse(data.progressByCourse);
          setError("");
        })
        .catch((dashboardError) => {
          if (cancelled) return;
          console.error("Dashboard loading error:", dashboardError);
          setError(
            dashboardError.response?.data?.message ||
              "Unable to load dashboard information.",
          );
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    load();
    window.addEventListener("focus", load);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", load);
    };
  }, [loadDashboardData]);

  const refreshDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await loadDashboardData();
      setCourses(data.courses);
      setEnrollments(data.enrollments);
      setProgressByCourse(data.progressByCourse);
    } catch (dashboardError) {
      console.error("Dashboard loading error:", dashboardError);
      setError(
        dashboardError.response?.data?.message ||
          "Unable to load dashboard information.",
      );
    } finally {
      setLoading(false);
    }
  };

  const enrolledCourseIds = useMemo(
    () =>
      new Set(
        enrollments
          .filter(
            (enrollment) =>
              enrollment.course?.status === "published" &&
              ["active", "completed"].includes(enrollment.status),
          )
          .map((enrollment) => enrollment.course._id),
      ),
    [enrollments],
  );

  const enrolledCourses = useMemo(
    () =>
      enrollments.filter(
        (enrollment) =>
          enrollment.course?.status === "published" &&
          ["active", "completed"].includes(enrollment.status),
      ),
    [enrollments],
  );

  const archivedEnrollments = useMemo(
    () =>
      enrollments.filter(
        (enrollment) => enrollment.course?.status === "archived",
      ),
    [enrollments],
  );

  const availableCourses = useMemo(
    () => courses.filter((course) => !enrolledCourseIds.has(course._id)),
    [courses, enrolledCourseIds],
  );

  const completedCourses = enrolledCourses.filter(
    (enrollment) =>
      enrollment.status === "completed" ||
      progressByCourse[enrollment.course._id]?.progress?.percentage === 100,
  ).length;

  const activeCourses = enrolledCourses.length - completedCourses;

  const averageProgress = useMemo(() => {
    const progressValues = enrolledCourses
      .map(
        (enrollment) =>
          progressByCourse[enrollment.course._id]?.progress?.percentage,
      )
      .filter((percentage) => typeof percentage === "number");

    if (progressValues.length === 0) return 0;

    return Math.round(
      progressValues.reduce((total, percentage) => total + percentage, 0) /
        progressValues.length,
    );
  }, [enrolledCourses, progressByCourse]);

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return availableCourses;

    return availableCourses.filter((course) =>
      [
        course.title,
        course.code,
        course.introduction,
        course.description,
        course.instructor,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [availableCourses, search]);

  const handleEnroll = async (courseId) => {
    try {
      setEnrollingCourseId(courseId);
      setMessage("");

      await api.post(`/enrollments/${courseId}`);
      setMessage("You’re enrolled! The course is now in My Courses.");
      await refreshDashboardData();
    } catch (enrollmentError) {
      console.error("Enrollment error:", enrollmentError);
      setMessage(
        enrollmentError.response?.data?.message ||
          "Unable to enroll in this course. Please try again.",
      );
    } finally {
      setEnrollingCourseId(null);
    }
  };

  const handleRemoveCourse = async (enrollment) => {
    const courseTitle = enrollment.course?.title || "this course";
    const confirmed = window.confirm(
      `Remove "${courseTitle}" from My Courses? Your saved progress will be kept.`,
    );

    if (!confirmed) return;

    try {
      setWithdrawingEnrollmentId(enrollment._id);
      setMessage("");
      setError("");

      const response = await api.patch(
        `/enrollments/${enrollment._id}/withdraw`,
      );
      setMessage(
        response.data.message ||
          `"${courseTitle}" was removed from your dashboard.`,
      );
      await refreshDashboardData();
    } catch (withdrawError) {
      console.error("Removing course failed:", withdrawError);
      setError(
        withdrawError.response?.data?.message ||
          "Unable to remove this course. Please try again.",
      );
    } finally {
      setWithdrawingEnrollmentId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      navigate("/", { replace: true });
    } catch (logoutError) {
      console.error("Logout failed:", logoutError);
      setMessage(
        logoutError.response?.data?.message || "Unable to log out.",
      );
    }
  };

  const stats = [
    {
      label: "Enrolled courses",
      value: enrolledCourses.length,
      detail: "Your learning path",
    },
    {
      label: "In progress",
      value: activeCourses,
      detail: "Keep up the momentum",
    },
    {
      label: "Completed",
      value: completedCourses,
      detail: "Milestones reached",
    },
    {
      label: "Average progress",
      value: `${averageProgress}%`,
      detail: "Across courses with lessons",
    },
  ];

  const renderCourseCard = (enrollment) => {
    const course = enrollment.course;
    const courseProgress = progressByCourse[course._id];
    const progress = courseProgress?.progress;
    const percentage = progress?.percentage ?? 0;

    return (
      <motion.article
        key={enrollment._id}
        initial={{ y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
              {course.code || "Course"}
            </p>
            <h3 className="mt-2 text-lg font-bold text-slate-900">
              {course.title}
            </h3>
          </div>
          <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
            {enrollment.status || "active"}
          </span>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
          {course.introduction ||
            course.description ||
            "Course information will be available soon."}
        </p>

        <div className="mt-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">Course progress</span>
            {progress ? (
              <span className="font-semibold text-slate-900">
                {percentage}%
              </span>
            ) : null}
          </div>

          {courseProgress?.error ? (
            <p className="mt-2 text-sm text-slate-500">
              Progress is temporarily unavailable.
            </p>
          ) : progress?.totalLessons === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              No published lessons yet.
            </p>
          ) : (
            <>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label={`${course.title} progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percentage}
              >
                <div
                  className="h-full rounded-full bg-orange-500 transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {progress
                  ? `${progress.completedLessons} of ${progress.totalLessons} lessons completed`
                  : "Loading course progress..."}
              </p>
            </>
          )}
        </div>

        {progress?.lastLesson && (
          <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
            Last lesson:{" "}
            <span className="font-medium text-slate-900">
              {progress.lastLesson.title}
            </span>
          </p>
        )}

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => navigate(`/student/courses/${course._id}`)}
            className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Open course
          </button>
          <button
            type="button"
            onClick={() => handleRemoveCourse(enrollment)}
            disabled={withdrawingEnrollmentId === enrollment._id}
            className="w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {withdrawingEnrollmentId === enrollment._id
              ? "Removing..."
              : "Remove course"}
          </button>
        </div>
      </motion.article>
    );
  };

  const renderExploreCard = (course) => (
    <motion.article
      key={course._id}
      initial={{ y: 18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-xl"
    >
      <div className="h-1.5 bg-orange-500" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
          {course.code || "New course"}
        </p>
        <h3 className="mt-2 text-lg font-bold text-slate-900">
          {course.title}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
          {course.introduction ||
            course.description ||
            "Course information will be available soon."}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 text-sm text-slate-500">
          <span>{course.instructor || "Instructor to be announced"}</span>
          <span>
            Capacity: {course.capacity ?? "—"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleEnroll(course._id)}
          disabled={enrollingCourseId === course._id}
          className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enrollingCourseId === course._id ? "Enrolling..." : "Enroll now"}
        </button>
      </div>
    </motion.article>
  );

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="flex w-full flex-col bg-slate-950 p-5 text-white md:fixed md:inset-y-0 md:left-0 md:w-64 md:overflow-y-auto md:p-6">
        <div className="flex items-center justify-between md:block">
          <div>
            <p className="text-xl font-bold tracking-tight">
              Class<span className="text-orange-500">Enroll</span>
            </p>
            <p className="mt-1 text-xs text-slate-400">Student portal</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white md:hidden"
          >
            Log out
          </button>
        </div>

        <p className="mb-3 mt-8 hidden text-xs font-semibold uppercase tracking-wider text-slate-500 md:block">
          Learning
        </p>
        <nav
          aria-label="Student navigation"
          className="mt-5 flex gap-2 overflow-x-auto md:mt-0 md:flex-col"
        >
          {navigationItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveSection(item.id);
                setSearch("");
              }}
              aria-current={activeSection === item.id ? "page" : undefined}
              className={`shrink-0 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activeSection === item.id
                  ? "bg-orange-500 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto hidden border-t border-slate-800 pt-5 md:block">
          <p className="truncate text-sm font-semibold">
            {user?.name || "Student"}
          </p>
          <p className="mt-1 truncate text-xs text-slate-400">
            {user?.email || "Signed in"}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 w-full rounded-lg px-3 py-2 text-left text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10 md:ml-64">
        <div className="mx-auto max-w-7xl">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
                Student learning portal
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {activeSection === "overview"
                  ? `Welcome back, ${user?.name || "Student"}`
                  : navigationItems.find((item) => item.id === activeSection)
                      ?.label}
              </h1>
              <p className="mt-2 text-slate-500">
                Keep learning, track your progress, and discover your next course.
              </p>
            </div>
            <p className="hidden text-sm text-slate-500 sm:block">
              {user?.email}
            </p>
          </header>

          {message && (
            <div
              role="status"
              className="mt-6 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800"
            >
              {message}
            </div>
          )}

          {!loading && archivedEnrollments.length > 0 && (
            <div
              role="status"
              className="mt-6 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800"
            >
              {archivedEnrollments.length === 1
                ? `"${archivedEnrollments[0].course.title}" was archived by the administrator and has been removed from My Courses.`
                : `${archivedEnrollments.length} courses were archived by the administrator and have been removed from My Courses.`}
            </div>
          )}

          {loading && (
            <div
              className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600"
              role="status"
            >
              Loading your learning dashboard...
            </div>
          )}

          {!loading && error && (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6">
              <p className="font-medium text-red-800">{error}</p>
              <button
                type="button"
                onClick={refreshDashboardData}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              {(activeSection === "overview" || activeSection === "courses") && (
                <section
                  aria-label="Learning statistics"
                  className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                  {stats.map((stat) => (
                    <article
                      key={stat.label}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <p className="text-sm font-medium text-slate-500">
                        {stat.label}
                      </p>
                      <p className="mt-3 text-3xl font-bold text-slate-900">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {stat.detail}
                      </p>
                    </article>
                  ))}
                </section>
              )}

              {(activeSection === "overview" ||
                activeSection === "courses") && (
                <section className="mt-10">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {activeSection === "overview"
                          ? "Pick up where you left off"
                          : "My Courses"}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Your enrolled courses and learning progress.
                      </p>
                    </div>
                    {activeSection === "overview" && enrolledCourses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveSection("courses")}
                        className="text-sm font-semibold text-orange-600 hover:text-orange-700"
                      >
                        View all courses
                      </button>
                    )}
                  </div>

                  {enrolledCourses.length === 0 ? (
                    <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                      <h3 className="font-semibold text-slate-900">
                        Your learning journey starts here
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Explore the available courses and enroll in one to see it here.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveSection("explore")}
                        className="mt-5 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                      >
                        Explore courses
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 grid gap-5 lg:grid-cols-2">
                      {(activeSection === "overview"
                        ? enrolledCourses.slice(0, 2)
                        : enrolledCourses
                      ).map(renderCourseCard)}
                    </div>
                  )}
                </section>
              )}

              {(activeSection === "overview" || activeSection === "explore") && (
                <section className="mt-10">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {activeSection === "overview"
                          ? "Discover something new"
                          : "Explore Courses"}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Find a course that matches your goals.
                      </p>
                    </div>
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                      <label className="w-full sm:max-w-xs">
                        <span className="sr-only">Search available courses</span>
                        <input
                          type="search"
                          value={search}
                          onChange={(event) => setSearch(event.target.value)}
                          placeholder="Search courses..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={refreshDashboardData}
                        disabled={loading}
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600 disabled:opacity-60"
                      >
                        {loading ? "Refreshing..." : "Refresh"}
                      </button>
                    </div>
                  </div>

                  {filteredCourses.length === 0 ? (
                    <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                      <h3 className="font-semibold text-slate-900">
                        {search
                          ? "No courses match your search"
                          : "No new courses available"}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        {search
                          ? "Try another title, course code, or instructor."
                          : "New published courses will appear here."}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5 grid gap-5 lg:grid-cols-2">
                      {filteredCourses
                        .slice(0, activeSection === "overview" ? 2 : undefined)
                        .map(renderExploreCard)}
                    </div>
                  )}

                  {activeSection === "overview" && filteredCourses.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setActiveSection("explore")}
                      className="mt-5 text-sm font-semibold text-orange-600 hover:text-orange-700"
                    >
                      Browse all {availableCourses.length} available courses
                    </button>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;

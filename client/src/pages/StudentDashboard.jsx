import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";
import { Badge } from "../components/ui/Badge";
import { Input } from "../components/ui/Input";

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
      setMessage("You're enrolled! The course is now in My Courses.");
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
        transition={{ duration: 0.4, delay: 0.08 }}
        className="flex flex-col overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm transition-all hover:shadow-xl hover:border-orange-300/60 dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">
              {course.code || "Course"}
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
              {course.title}
            </h3>
          </div>
          <Badge variant="active">
            {enrollment.status || "active"}
          </Badge>
        </div>

        <p className="mt-0 px-5 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {course.introduction ||
            course.description ||
            "Course information will be available soon."}
        </p>

        <div className="mt-auto border-t border-slate-100 dark:border-slate-800">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between text-sm mb-3">
              <span className="font-medium text-slate-700 dark:text-slate-300">Course progress</span>
              {progress ? (
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {percentage}%
                </span>
              ) : null}
            </div>

            {courseProgress?.error ? (
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Progress is temporarily unavailable.
              </p>
            ) : progress?.totalLessons === 0 ? (
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                No published lessons yet.
              </p>
            ) : (
              <>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label={`${course.title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}>
                  <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500" style={{ width: `${percentage}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {progress
                    ? `${progress.completedLessons} of ${progress.totalLessons} lessons completed`
                    : "Loading course progress..."}
                </p>
              </>
            )}
          </div>

          {progress?.lastLesson && (
            <div className="border-t border-slate-100 pt-4 px-5 dark:border-slate-800">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Last lesson:{" "}
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {progress.lastLesson.title}
                </span>
              </p>
            </div>
          )}

          <div className="mt-4 grid gap-2 px-5 pb-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => navigate(`/student/courses/${course._id}`)}
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:shadow-orange-500/30"
            >
              Open course
            </button>
            <button
              type="button"
              onClick={() => handleRemoveCourse(enrollment)}
              disabled={withdrawingEnrollmentId === enrollment._id}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 transition dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {withdrawingEnrollmentId === enrollment._id
                ? "Removing..."
                : "Remove course"}
            </button>
          </div>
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
      transition={{ duration: 0.4, delay: 0.08 }}
      className="flex flex-col overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm transition-all hover:shadow-xl hover:border-orange-300/60 dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-500" />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">
          {course.code || "New course"}
        </p>
        <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
          {course.title}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {course.introduction ||
            course.description ||
            "Course information will be available soon."}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
          <span>{course.instructor || "Instructor to be announced"}</span>
          <span>
            Capacity: {course.capacity ?? "—"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleEnroll(course._id)}
          disabled={enrollingCourseId === course._id}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enrollingCourseId === course._id ? "Enrolling..." : "Enroll now"}
        </button>
      </div>
    </motion.article>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 md:flex">
      <aside className="flex w-full flex-col bg-gradient-to-br from-slate-950 via-slate-950 to-slate-800 p-5 text-white shadow-xl shadow-slate-950/10 md:fixed md:inset-y-0 md:left-0 md:w-64 md:overflow-y-auto md:p-6">
        <div className="flex items-center justify-between md:block">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 text-lg font-black text-white shadow-lg shadow-orange-950/30">
                C
              </span>
              <p className="text-xl font-bold tracking-tight">
                Class<span className="text-orange-400">Enroll</span>
              </p>
            </div>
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
              className={`shrink-0 rounded-xl px-4 py-3 text-left text-sm font-medium transition-all ${
                activeSection === item.id
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-950/30"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
          <Link
            to="/"
            className="shrink-0 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-300 transition-all hover:bg-white/10 hover:text-white"
          >
            Home page
          </Link>
        </nav>

        <div className="mt-auto hidden border-t border-slate-800 pt-6 md:block">
          <div className="flex items-center gap-3 mb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-lg font-bold text-white">
              {user?.name?.trim().charAt(0).toUpperCase() || "S"}
            </span>
            <div>
              <p className="truncate text-sm font-semibold">
                {user?.name || "Student"}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-400">
                {user?.email || "Signed in"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
          >
            Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10 md:ml-64">
        <div className="mx-auto max-w-7xl">
          <header className="relative flex flex-wrap items-end justify-between gap-4 overflow-hidden rounded-[1.5rem] border border-slate-200/60 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700 dark:bg-slate-900">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
                Student learning portal
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                {activeSection === "overview"
                  ? `Welcome back, ${user?.name || "Student"}`
                  : navigationItems.find((item) => item.id === activeSection)
                      ?.label}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
                Keep learning, track your progress, and discover your next course.
              </p>
            </div>
            <div className="hidden items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-sm text-slate-600 sm:flex dark:bg-slate-800 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {user?.email}
            </div>
          </header>

          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, delay: 0.08 }}
              role="status"
              className="mt-6 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm dark:border-orange-900/30 dark:bg-orange-900/10 dark:text-orange-300"
            >
              {message}
            </motion.div>
          )}

          {!loading && archivedEnrollments.length > 0 && (
            <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm dark:border-orange-900/30 dark:bg-orange-900/10 dark:text-orange-300">
              {archivedEnrollments.length === 1
                ? `"${archivedEnrollments[0].course.title}" was archived by the administrator and has been removed from My Courses.`
                : `${archivedEnrollments.length} courses were archived by the administrator and have been removed from My Courses.`}
            </div>
          )}

          {loading && (
            <div className="mt-8 rounded-[1.5rem] border border-slate-200 bg-white p-8 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400" role="status">
              <div className="inline-block animate-pulse rounded-full h-8 w-8 bg-orange-500 mb-3" />
              <p>Loading your learning dashboard...</p>
            </div>
          )}

          {!loading && !error && (
            <>
              {(activeSection === "overview" || activeSection === "courses") && (
                <section
                  aria-label="Learning statistics"
                  className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
                >
                  {stats.map((stat) => (
                    <motion.article
                      key={stat.label}
                      initial={{ y: 14, opacity: 0 }}
                      whileInView={{ y: 0, opacity: 1 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.35, delay: 0.08 }}
                      whileHover={{ y: -3 }}
                      className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                    >
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {stat.label}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                        {stat.detail}
                      </p>
                    </motion.article>
                  ))}
                </section>
              )}

              {(activeSection === "overview" ||
                activeSection === "courses") && (
                <section className="mt-10">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {activeSection === "overview"
                          ? "Pick up where you left off"
                          : "My Courses"}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Your enrolled courses and learning progress.
                      </p>
                    </div>
                    {activeSection === "overview" && enrolledCourses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveSection("courses")}
                        className="text-sm font-semibold text-orange-600 hover:text-orange-700 transition dark:text-orange-400 dark:hover:text-orange-300"
                      >
                        View all courses
                      </button>
                    )}
                  </div>

                  {enrolledCourses.length === 0 ? (
                    <div className="mt-5 rounded-[1.5rem] border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4 dark:bg-slate-800">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 8.068 9.246 9.141 7 10c-2.257.86-3.527 2.127-3.527 3.527 0 1.401 1.27 2.53 2.827 3.141 1.557.602 3.176.773 4.722.773 1.545 0 3.165-.171 4.722-.773 1.557-.602 2.827-1.74 2.827-3.141 0-1.4-1.27-2.667-3.527-3.527.549-0.857 1.454-1.58 2.438-1.952M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /></svg>
                      </div>
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                        Your learning journey starts here
                      </h3>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Explore the available courses and enroll in one to see it here.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveSection("explore")}
                        className="mt-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:shadow-orange-500/30"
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
                      <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {activeSection === "overview"
                          ? "Discover something new"
                          : "Explore Courses"}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Find a course that matches your goals.
                      </p>
                    </div>
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                      <label className="w-full sm:max-w-xs">
                        <span className="sr-only">Search available courses</span>
                        <Input
                          id="search"
                          type="search"
                          value={search}
                          onChange={(event) => setSearch(event.target.value)}
                          placeholder="Search courses..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-orange-500 dark:focus:ring-orange-900/50"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={refreshDashboardData}
                        disabled={loading}
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-orange-400"
                      >
                        {loading ? "Refreshing..." : "Refresh"}
                      </button>
                    </div>
                  </div>

                  {filteredCourses.length === 0 ? (
                    <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                        {search
                          ? "No courses match your search"
                          : "No new courses available"}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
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
                      className="mt-5 text-sm font-semibold text-orange-600 hover:text-orange-700 transition dark:text-orange-400 dark:hover:text-orange-300"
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

import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import api from "../api/axios";
import HomeNavigation from "../components/HomeNavigation";

const featureItems = [
  ["01", "Course Enrollment", "Explore available courses and enroll in subjects that match your learning interests."],
  ["02", "Learning Materials", "Understand concepts through organized lessons, written explanations and video materials."],
  ["03", "Learning Progress", "Monitor completed lessons and continue learning from where you previously stopped."],
  ["04", "Student Dashboard", "Access your enrolled courses, learning activities and personal progress in one place."],
  ["05", "Admin Management", "Administrators can create courses and organize modules, lessons and learning content."],
  ["06", "Flexible Learning", "Return to your learning activities and continue studying at your own pace."],
];

const learningSteps = [
  ["1", "Create an account", "Register as a student to access the learning platform."],
  ["2", "Choose a course", "Explore available subjects and enroll in your preferred courses."],
  ["3", "Start learning", "Study lessons, track your progress and keep improving."],
];

const Home = () => {
  const location = useLocation();
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");

  const fetchPublicSummary = useCallback(async () => {
    const response = await api.get("/public/summary");
    return response.data;
  }, []);

  const refreshSummary = async () => {
    setSummaryLoading(true);
    setSummaryError("");

    try {
      setSummary(await fetchPublicSummary());
    } catch (error) {
      console.error("Loading public course information failed:", error);
      setSummaryError(
        error.response?.data?.message ||
          "Unable to load current course information.",
      );
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadSummary = () => {
      fetchPublicSummary()
        .then((data) => {
          if (cancelled) return;
          setSummary(data);
          setSummaryError("");
        })
        .catch((error) => {
          if (cancelled) return;
          console.error("Loading public course information failed:", error);
          setSummaryError(
            error.response?.data?.message ||
              "Unable to load current course information.",
          );
        })
        .finally(() => {
          if (!cancelled) setSummaryLoading(false);
        });
    };

    loadSummary();
    window.addEventListener("focus", loadSummary);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", loadSummary);
    };
  }, [fetchPublicSummary]);

  useEffect(() => {
    if (!location.hash) return;

    document
      .getElementById(location.hash.slice(1))
      ?.scrollIntoView({ behavior: "smooth" });
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-white text-slate-900">

      <HomeNavigation />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden hero-gradient text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 -bottom-20 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-10 sm:px-8 sm:py-14 md:grid-cols-2 md:py-16 lg:gap-10">

          <motion.div
            initial={{ x: -28, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.16 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-400 mb-5">
              <span className="relative flex h-1.5 w-1.5 rounded-full bg-orange-400 animate-pulse" />
              New courses added weekly
            </div>

            <p className="text-orange-400 uppercase tracking-widest font-semibold text-sm">
              Welcome to ClassEnroll
            </p>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight mt-4 sm:mt-5">
              Learn new skills.<br />
              <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
                Grow your future.
              </span>
            </h1>

            <p className="text-slate-300 text-lg leading-relaxed mt-6 max-w-lg">
              Discover courses, understand new concepts and develop your
              knowledge through an organized and simple learning experience.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">
              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-3.5 font-semibold text-white shadow-lg shadow-orange-950/20 transition-all hover:-translate-y-1 hover:shadow-orange-500/30"
              >
                Start Learning
              </Link>

              <Link
                to="/login"
                className="rounded-xl border border-white/30 bg-white/10 px-8 py-3.5 font-semibold text-white transition-all hover:border-white hover:bg-white hover:text-[#17243B]"
              >
                Sign In
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                  <span className="text-orange-400 text-xs">A+</span>
                </div>
                <span>Rated 4.9/5 by students</span>
              </div>
              <div className="h-4 w-px bg-white/30" />
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                  <span className="text-orange-400 text-xs">10K+</span>
                </div>
                <span>Active learners</span>
              </div>
            </div>
          </motion.div>

          {/* HERO VISUAL */}
          <motion.div
            initial={{ y: 32, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.26, ease: "easeOut" }}
            className="relative rounded-3xl border border-white/20 bg-white/10 p-4 shadow-2xl shadow-slate-950/30 backdrop-blur-sm sm:p-6 md:p-8"
          >
            <div className="relative rounded-2xl bg-white p-6 text-slate-900 shadow-xl overflow-hidden sm:p-8">
              <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-transparent via-orange-400 to-transparent" />
              <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-orange-400 to-transparent" />

              <p className="text-sm font-semibold uppercase tracking-wider text-orange-500 mb-1">
                Your learning space
              </p>

              <h2 className="text-2xl font-bold mt-1 mb-6">
                Keep growing every day.
              </h2>

              <div className="space-y-4">
                <div className="flex items-center gap-4 bg-orange-50 rounded-xl p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                  </div>
                  <div>
                    <p className="font-semibold">Explore courses</p>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Discover subjects you want to learn.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-slate-100 rounded-xl p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-200 text-slate-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <p className="font-semibold">Learn at your pace</p>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Study using text and video materials.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-slate-100 rounded-xl p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-200 text-slate-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <p className="font-semibold">Track your progress</p>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Continue from where you stopped.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-3 pt-6 border-t border-slate-100">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 text-sm font-bold text-white shadow-md shadow-orange-500/20">
                  CE
                </div>
                <div>
                  <p className="font-semibold text-slate-900">ClassEnroll Team</p>
                  <p className="text-xs text-slate-400">Ready to help you succeed</p>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      <section id="courses" className="bg-white px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
                ClassEnroll community
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Learn with a growing community
              </h2>
            </div>
            <Button
              onClick={refreshSummary}
              disabled={summaryLoading}
              variant="outline"
            >
              {summaryLoading ? "Refreshing..." : "Refresh"}
            </Button>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card padding="p-5">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">
                Students enrolled
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {summaryLoading ? "..." : summary?.enrolledStudents ?? 0}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Students with an active or completed course enrollment.
              </p>
            </Card>
            <Card padding="p-5" border="border-orange-200">
              <p className="text-sm font-medium text-orange-700 uppercase tracking-wider">
                Courses open for enrollment
              </p>
              <p className="mt-2 text-3xl font-bold text-orange-500">
                {summaryLoading ? "..." : summary?.publishedCourses ?? 0}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Published courses currently available to students.
              </p>
            </Card>
            <Card padding="p-5" border="border-blue-200">
              <p className="text-sm font-medium text-blue-700 uppercase tracking-wider">
                Total lessons
              </p>
              <p className="mt-2 text-3xl font-bold text-blue-500">
                {summaryLoading ? "..." : summary?.totalLessons ?? 0}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Learning materials across all courses.
              </p>
            </Card>
            <Card padding="p-5" border="border-emerald-200">
              <p className="text-sm font-medium text-emerald-700 uppercase tracking-wider">
                Average progress
              </p>
              <p className="mt-2 text-3xl font-bold text-emerald-500">
                {summaryLoading ? "..." : summary?.averageProgress ?? 0}%
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Across all enrolled courses.
              </p>
            </Card>
          </div>

          {summaryError && (
            <Card border="border-red-200" padding="p-4" hover={false}>
              <p role="alert" className="flex items-start gap-3 text-sm text-red-700">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                {summaryError}
              </p>
            </Card>
          )}

          <div className="mt-8">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                Courses you can enroll in
              </h3>
              <p className="mt-2 text-slate-600">
                New published courses appear here as soon as the administrator makes them available.
              </p>
            </div>

            {summaryLoading ? (
              <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} padding="p-5">
                    <div className="h-24 bg-slate-200 rounded-xl mb-4 animate-pulse" />
                    <h4 className="h-6 bg-slate-200 rounded w-3/4 mb-2 animate-pulse" />
                    <p className="h-4 bg-slate-200 rounded w-1/2 mb-4 animate-pulse" />
                    <div className="h-3 bg-slate-200 rounded w-1/3 mb-3 animate-pulse" />
                    <div className="h-3 bg-slate-200 rounded w-2/3 animate-pulse" />
                  </Card>
                ))}
              </div>
            ) : summary?.courses?.length ? (
              <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {summary.courses.slice(0, 6).map((course, index) => (
                  <motion.article
                    key={course._id}
                    initial={{ y: 20, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: 0.08 + index * 0.05 }}
                    whileHover={{ y: -6 }}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:border-orange-300/60"
                  >
                    <div className="h-48 bg-slate-100 rounded-t-xl overflow-hidden">
                      <div className="absolute top-4 left-4 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-orange-500/90 text-xs font-semibold text-white">
                        {course.code}
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h4 className="mt-2 text-lg font-bold text-slate-900 leading-tight">
                        {course.title}
                      </h4>
                      <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
                        {course.introduction || course.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-500">
                        <span>{course.instructor || "Instructor to be announced"}</span>
                        <span className="flex items-center gap-1">
                          <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          Capacity: {course.capacity}
                        </span>
                      </div>
                      <Link
                        to="/register"
                        className="mt-5 rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/30"
                      >
                        Join to enroll
                      </Link>
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <Card border="border-dashed border-slate-300" padding="p-8" hover={false} className="text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 8.068 9.246 9.141 7 10c-2.257.86-3.527 2.127-3.527 3.527 0 1.401 1.27 2.53 2.827 3.141 1.557.602 3.176.773 4.722.773 1.545 0 3.165-.171 4.722-.773 1.557-.602 2.827-1.74 2.827-3.141 0-1.4-1.27-2.667-3.527-3.527.549-0.857 1.454-1.58 2.438-1.952M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /></svg>
                </div>
                <h3 className="font-semibold text-slate-900">
                  No published courses right now
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Please check back soon. New courses are added regularly.
                </p>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-orange-500 font-semibold uppercase tracking-widest text-sm">
            About us
          </p>
          <h2 className="text-3xl md:text-4xl font-bold mt-4">
            What is ClassEnroll?
          </h2>
          <p className="text-slate-600 leading-relaxed mt-6 max-w-xl mx-auto">
            ClassEnroll is a course enrollment and learning platform designed to
            help students access learning materials, enroll in courses and
            monitor their learning progress. Administrators organize and manage
            the courses available on the platform.
          </p>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="bg-gradient-to-b from-slate-50 to-orange-50/50 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="text-center mb-8">
            <p className="text-orange-500 font-semibold uppercase tracking-widest text-sm">
              What you can do
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mt-4">
              Everything you need to learn
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featureItems.map(([number, title, description], index) => (
              <motion.article
                key={number}
                initial={{ y: 18, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: 0.08 + index * 0.05 }}
                whileHover={{ y: -5 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 transition-all hover:border-orange-300/60"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-sm font-bold text-orange-700 mb-1">
                  {number}
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {title}
                </h3>
                <p className="mt-3 leading-relaxed text-slate-600">
                  {description}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
        <div className="text-center mb-8">
          <p className="text-orange-500 font-semibold uppercase tracking-widest text-sm">
            Getting started
          </p>
          <h2 className="text-3xl md:text-4xl font-bold mt-4">
            How ClassEnroll works
          </h2>
        </div>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {learningSteps.map(([number, title, description], index) => (
            <motion.article
              key={number}
              initial={{ y: 18, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: 0.08 + index * 0.08 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8 relative group"
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg shadow-orange-500/40 z-10 group-hover:scale-110 transition-transform">
                <span className="text-lg font-bold">{number}</span>
              </div>
              <h3 className="mt-10 text-xl font-bold text-slate-900">{title}</h3>
              <p className="mt-4 text-slate-600 leading-relaxed">{description}</p>
            </motion.article>
          ))}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[1px] w-[calc(100%-4rem)] bg-slate-200 hidden md:block" />
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="hero-gradient px-5 py-12 text-center text-white sm:px-6 sm:py-14">
        <div className="relative mx-auto max-w-2xl">
          <div className="absolute inset-0 bg-orange-500/10 blur-xl rounded-2xl" />
          <h2 className="relative text-3xl md:text-4xl font-bold z-10">
            Ready to begin your learning journey?
          </h2>
          <p className="relative text-slate-300 mt-4 z-10 max-w-lg mx-auto">
            Create your student account and start exploring ClassEnroll.
          </p>
          <Link
            className="relative mt-6 inline-block rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-3.5 font-semibold text-white shadow-lg shadow-orange-950/20 transition-all hover:-translate-y-1 hover:shadow-orange-500/30 z-10"
            to="/register"
          >
            Create Your Account
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">Class<span className="text-orange-500">Enroll</span></span>
          </div>
          <p className="text-sm">
            Learn. Grow. Achieve.
          </p>
          <p className="text-sm">
            © {new Date().getFullYear()} ClassEnroll. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
};

export default Home;

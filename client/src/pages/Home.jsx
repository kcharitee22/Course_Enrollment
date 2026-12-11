import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";

const Home = () => {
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

  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* NAVIGATION BAR */}
      <motion.nav
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl"
      >
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

          <Link to="/" className="text-2xl font-bold">
            Class<span className="text-orange-500">Enroll</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <a href="#about" className="text-slate-600 hover:text-orange-500">
              About
            </a>

            <a href="#courses" className="text-slate-600 hover:text-orange-500">
              Courses
            </a>

            <a href="#features" className="text-slate-600 hover:text-orange-500">
              Features
            </a>

            <a href="#how-it-works" className="text-slate-600 hover:text-orange-500">
              How it works
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="font-semibold text-slate-700 hover:text-orange-500"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-semibold transition"
            >
              Get Started
            </Link>
          </div>

        </div>
      </motion.nav>

      {/* HERO SECTION */}
      <section className="bg-[#17243B] text-white">
        <div className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

          <motion.div
            initial={{ x: -28, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.08 }}
          >
            <p className="text-orange-400 uppercase tracking-widest font-semibold text-sm">
              Welcome to ClassEnroll
            </p>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight mt-5">
              Learn new skills.
              <span className="text-orange-500"> Grow your future.</span>
            </h1>

            <p className="text-slate-300 text-lg leading-relaxed mt-6">
              Discover courses, understand new concepts and
              develop your knowledge through an organized
              and simple learning experience.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">
              <Link
                to="/register"
                className="bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-lg font-semibold transition"
              >
                Start Learning
              </Link>

              <Link
                to="/login"
                className="border border-slate-400 hover:bg-white hover:text-[#17243B] px-7 py-3 rounded-lg font-semibold transition"
              >
                Sign In
              </Link>
            </div>
          </motion.div>

          {/* HERO VISUAL */}
          <motion.div
            initial={{ y: 32, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.18, ease: "easeOut" }}
            className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl shadow-slate-950/20 md:p-10"
          >
            <div className="bg-white rounded-2xl p-6 text-slate-900 shadow-xl">

              <p className="text-sm font-semibold text-orange-500">
                YOUR LEARNING SPACE
              </p>

              <h2 className="text-2xl font-bold mt-3">
                Keep growing every day.
              </h2>

              <div className="mt-7 space-y-4">

                <div className="bg-orange-50 rounded-xl p-4">
                  <p className="font-semibold">Explore courses</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Discover subjects you want to learn.
                  </p>
                </div>

                <div className="bg-slate-100 rounded-xl p-4">
                  <p className="font-semibold">Learn at your pace</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Study using text and video materials.
                  </p>
                </div>

                <div className="bg-slate-100 rounded-xl p-4">
                  <p className="font-semibold">Track your progress</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Continue from where you stopped.
                  </p>
                </div>

              </div>
            </div>
          </motion.div>

        </div>
      </section>

      <section id="courses" className="bg-white px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
                ClassEnroll community
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                Learn with a growing community
              </h2>
            </div>
            <button
              type="button"
              onClick={refreshSummary}
              disabled={summaryLoading}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600 disabled:opacity-60"
            >
              {summaryLoading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-medium text-slate-500">
                Students enrolled
              </p>
              <p className="mt-2 text-4xl font-bold text-slate-900">
                {summaryLoading ? "..." : summary?.enrolledStudents ?? 0}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Students with an active or completed course enrollment.
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-medium text-slate-500">
                Courses open for enrollment
              </p>
              <p className="mt-2 text-4xl font-bold text-orange-500">
                {summaryLoading ? "..." : summary?.publishedCourses ?? 0}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Published courses currently available to students.
              </p>
            </article>
          </div>

          {summaryError && (
            <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {summaryError}
            </p>
          )}

          <div className="mt-10">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                Courses you can enroll in
              </h3>
              <p className="mt-2 text-slate-600">
                New published courses appear here as soon as the administrator makes them available.
              </p>
            </div>

            {summaryLoading ? (
              <p className="mt-5 rounded-xl bg-slate-50 p-6 text-slate-500">
                Loading available courses...
              </p>
            ) : summary?.courses?.length ? (
              <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {summary.courses.slice(0, 6).map((course, index) => (
                  <motion.article
                    key={course._id}
                    initial={{ y: 20, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: index * 0.05 }}
                    whileHover={{ y: -6 }}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                      {course.code}
                    </p>
                    <h4 className="mt-2 text-lg font-bold text-slate-900">
                      {course.title}
                    </h4>
                    <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
                      {course.introduction || course.description}
                    </p>
                    <div className="mt-5 flex items-center justify-between gap-3 text-sm text-slate-500">
                      <span>{course.instructor || "Instructor to be announced"}</span>
                      <span>Capacity: {course.capacity}</span>
                    </div>
                    <Link
                      to="/register"
                      className="mt-5 rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
                    >
                      Join to enroll
                    </Link>
                  </motion.article>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-xl bg-slate-50 p-6 text-slate-600">
                There are no published courses right now. Please check back soon.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="max-w-7xl mx-auto px-6 py-20">

        <div className="max-w-3xl mx-auto text-center">
          <p className="text-orange-500 font-semibold uppercase tracking-widest text-sm">
            About us
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mt-4">
            What is ClassEnroll?
          </h2>

          <p className="text-slate-600 leading-relaxed mt-6">
            ClassEnroll is a course enrollment and learning
            platform designed to help students access learning
            materials, enroll in courses and monitor their
            learning progress. Administrators organize and
            manage the courses available on the platform.
          </p>
        </div>

      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="bg-slate-50 py-20">

        <div className="max-w-7xl mx-auto px-6">

          <div className="text-center mb-12">
            <p className="text-orange-500 font-semibold uppercase tracking-widest text-sm">
              What you can do
            </p>

            <h2 className="text-3xl md:text-4xl font-bold mt-4">
              Everything you need to learn
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

            <div className="bg-white p-7 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-orange-500 text-3xl font-bold">01</div>
              <h3 className="text-xl font-bold mt-5">
                Course Enrollment
              </h3>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Explore available courses and enroll in the
                subjects that match your learning interests.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-orange-500 text-3xl font-bold">02</div>
              <h3 className="text-xl font-bold mt-5">
                Learning Materials
              </h3>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Understand concepts through organized lessons,
                written explanations and video materials.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-orange-500 text-3xl font-bold">03</div>
              <h3 className="text-xl font-bold mt-5">
                Learning Progress
              </h3>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Monitor completed lessons and continue learning
                from where you previously stopped.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-orange-500 text-3xl font-bold">04</div>
              <h3 className="text-xl font-bold mt-5">
                Student Dashboard
              </h3>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Access your enrolled courses, learning activities
                and personal progress in one place.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-orange-500 text-3xl font-bold">05</div>
              <h3 className="text-xl font-bold mt-5">
                Admin Management
              </h3>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Administrators can create courses and organize
                modules, lessons and learning content.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-orange-500 text-3xl font-bold">06</div>
              <h3 className="text-xl font-bold mt-5">
                Flexible Learning
              </h3>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Return to your learning activities and continue
                studying at your own pace.
              </p>
            </div>

          </div>
        </div>

      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center mb-12">
          <p className="text-orange-500 font-semibold uppercase tracking-widest text-sm">
            Getting started
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mt-4">
            How ClassEnroll works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          <div className="text-center p-6">
            <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto">
              1
            </div>
            <h3 className="font-bold text-xl mt-5">
              Create an account
            </h3>
            <p className="text-slate-600 mt-3">
              Register as a student to access the learning platform.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto">
              2
            </div>
            <h3 className="font-bold text-xl mt-5">
              Choose a course
            </h3>
            <p className="text-slate-600 mt-3">
              Explore available subjects and enroll in your preferred courses.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto">
              3
            </div>
            <h3 className="font-bold text-xl mt-5">
              Start learning
            </h3>
            <p className="text-slate-600 mt-3">
              Study lessons, track your progress and keep improving.
            </p>
          </div>

        </div>

      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="bg-[#17243B] text-white py-16 px-6 text-center">

        <h2 className="text-3xl md:text-4xl font-bold">
          Ready to begin your learning journey?
        </h2>

        <p className="text-slate-300 mt-4">
          Create your student account and start exploring ClassEnroll.
        </p>

        <Link
          to="/register"
          className="inline-block mt-8 bg-orange-500 hover:bg-orange-600 px-8 py-3 rounded-lg font-semibold transition"
        >
          Create Your Account
        </Link>

      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 px-6 py-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-4">

          <p className="font-bold text-white text-xl">
            Class<span className="text-orange-500">Enroll</span>
          </p>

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
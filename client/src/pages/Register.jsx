import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";

const Register = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);
    let accountCreated = false;

    try {
      await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      accountCreated = true;

      const loginResponse = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });
      const user = loginResponse.data.user ?? loginResponse.data;

      if (user.role !== "student") {
        throw new Error("Your account has an unrecognized role.");
      }

      setUser(user);
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      navigate("/student", { replace: true });
    } catch (error) {
      console.error("Registration error:", error);

      setError(
        accountCreated
          ? "Your account was created, but automatic sign-in failed. Please log in."
          : error.response?.data?.message ||
            "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-50 via-slate-50 to-slate-100 p-2.5 sm:p-4 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
        className="grid min-h-[calc(100dvh-1.25rem)] w-full max-w-5xl overflow-hidden rounded-[1.5rem] border border-white/70 bg-white shadow-2xl shadow-slate-900/15 sm:min-h-[calc(100dvh-2rem)] md:min-h-0 md:h-auto md:max-h-[calc(100dvh-2rem)] md:grid-cols-2"
      >

        {/* LEFT SECTION */}
        <div className="relative hidden flex-col justify-between overflow-hidden hero-gradient p-7 text-white md:flex lg:p-8">
          <div>
            <div className="flex items-center gap-2 mb-8">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-lg font-black text-white">
                CE
              </span>
              <h1 className="text-xl font-bold tracking-tight">
                Class<span className="text-orange-400">Enroll</span>
              </h1>
            </div>

            <div className="relative z-10 mt-6">
              <p className="text-orange-400 font-semibold uppercase tracking-widest text-sm">
                Start learning today
              </p>

              <h2 className="mt-2.5 text-3xl font-bold leading-tight lg:text-4xl">
                Create your account and grow your knowledge.
              </h2>

              <p className="mt-4 leading-relaxed text-slate-300 max-w-lg">
                Join ClassEnroll to explore courses, understand new concepts and
                track your learning progress.
              </p>
            </div>
          </div>

          <div className="absolute -bottom-20 -right-16 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl" />
          <p className="relative z-10 mt-8 text-sm text-slate-400">
            Learn. Grow. Achieve.
          </p>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex min-h-0 flex-col justify-center p-4 sm:p-6 md:p-7">
          <a
            href="/"
            className="mb-3 inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600"
          >
            <span aria-hidden="true">←</span> Back to home
          </a>

          <div className="mb-3">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Create account
            </h2>

            <p className="text-slate-500 mt-1">
              Enter your details to join ClassEnroll.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 shadow-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-2.5">

            {/* FULL NAME */}
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Full name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                minLength={2}
                required
                className="w-full rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-2.5 outline-none transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-100/40 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-600 dark:placeholder:text-slate-500"
              />
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-2.5 outline-none transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-100/40 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-600 dark:placeholder:text-slate-500"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-2.5 pr-20 outline-none transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-100/40 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-600 dark:placeholder:text-slate-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-orange-600 hover:text-orange-700 transition"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Confirm password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-2.5 pr-20 outline-none transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-100/40 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-600 dark:placeholder:text-slate-500"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((previous) => !previous)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-orange-600 hover:text-orange-700 transition"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-3 font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:from-orange-600 hover:to-amber-600 hover:shadow-orange-500/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <span className="flex items-center justify-center gap-2"><span className="animate-spin block w-4 h-4 border-2 border-white border-r-transparent rounded-full" /> Creating account...</span> : "Create account"}
            </button>
          </form>

          {/* LOGIN LINK */}
          <div className="mt-4 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{" "}
              <a
                href="/login"
                className="font-semibold text-orange-600 hover:text-orange-700 transition"
              >
                Login
              </a>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;

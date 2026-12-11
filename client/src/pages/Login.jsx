import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useState } from "react";
import { motion } from "framer-motion";
import api from "../api/axios";

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Controls whether the password is visible.
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletedAccount, setDeletedAccount] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setDeletedAccount(false);
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const user = response.data.user ?? response.data;

      setUser(user);

      if (user.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (user.role === "student") {
        navigate("/student", { replace: true });
      } else {
        setError("Your account has an unrecognized role.");
      }

    } catch (error) {
      const responseData = error.response?.data;
      setDeletedAccount(responseData?.code === "ACCOUNT_DELETED");
      const validationErrors = responseData?.errors;
      const validationMessage =
        validationErrors && typeof validationErrors === "object"
          ? Object.values(validationErrors)
              .filter((message) => typeof message === "string")
              .join(" ")
          : "";

      setError(
        validationMessage ||
          responseData?.message ||
          "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-dvh items-center justify-center overflow-hidden bg-slate-100 p-3 sm:p-5">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="grid h-full max-h-[44rem] w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-900/10 md:grid-cols-2"
      >
        {/* LEFT SECTION */}
        <div className="hidden flex-col justify-between bg-[#17243B] p-8 text-white md:flex md:p-10">
          <div>
            <h1 className="text-3xl font-bold tracking-wide">
              Class<span className="text-orange-500">Enroll</span>
            </h1>

            <div className="mt-12">
              <p className="text-orange-500 font-semibold uppercase tracking-widest text-sm">
                Welcome to ClassEnroll
              </p>

              <h2 className="mt-3 text-3xl font-bold leading-tight lg:text-4xl">
                Your learning journey starts here.
              </h2>

              <p className="mt-4 leading-relaxed text-slate-300">
                Access your courses, explore new concepts, track your progress
                and continue learning wherever you left off.
              </p>
            </div>
          </div>

          <p className="mt-8 text-sm text-slate-400">Learn. Grow. Achieve.</p>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex min-h-0 flex-col justify-center p-5 sm:p-8 md:p-10">
          <a
            href="/"
            className="mb-4 inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600"
          >
            <span aria-hidden="true">←</span> Back to home
          </a>

          <div className="mb-5">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Welcome back!</h2>

            <p className="text-slate-500 mt-2">
              Sign in to continue your learning journey.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-sm text-red-700"
            >
              {error}
              {deletedAccount && (
                <p className="mt-2">
                  <a
                    href="/register"
                    className="font-semibold underline hover:text-red-900"
                  >
                    Create a new account
                  </a>
                </p>
              )}
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {success && (
            <div
              role="status"
              className="mb-3 rounded-lg border border-green-200 bg-green-50 p-2.5 text-sm text-green-700"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 pr-20 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-orange-600 hover:text-orange-700"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-500 py-2.5 font-semibold text-white shadow-md transition duration-200 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-xs text-slate-500 sm:text-sm">
              Your account is protected by ClassEnroll authentication.
            </p>
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-slate-500">
              Don't have an account?{" "}
              <a
                href="/register"
                className="font-semibold text-orange-600 hover:text-orange-700"
              >
                Register here
              </a>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;

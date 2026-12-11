import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";

const Register = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  // Stores the values entered by the student.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Controls password visibility.
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Controls messages and form submission.
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    // Check that both passwords match.
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Check the minimum password length.
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);
    let accountCreated = false;

    try {
      // Send registration information to the backend.
      await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      accountCreated = true;

      // Registration creates the account; login establishes its session.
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
    <div className="flex h-dvh items-center justify-center overflow-hidden bg-slate-100 p-3 sm:p-5">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="grid h-full max-h-[46rem] w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-900/10 md:grid-cols-2"
      >

        {/* LEFT SECTION */}
        <div className="hidden flex-col justify-between bg-[#17243B] p-8 text-white md:flex md:p-10">
          <div>
            <h1 className="text-3xl font-bold tracking-wide">
              Class<span className="text-orange-500">Enroll</span>
            </h1>

            <div className="mt-12">
              <p className="text-orange-500 font-semibold uppercase tracking-widest text-sm">
                Start learning today
              </p>

              <h2 className="mt-3 text-3xl font-bold leading-tight lg:text-4xl">
                Create your account and grow your knowledge.
              </h2>

              <p className="mt-4 leading-relaxed text-slate-300">
                Join ClassEnroll to explore courses, understand
                new concepts and track your learning progress.
              </p>
            </div>
          </div>

          <p className="mt-8 text-sm text-slate-400">
            Learn. Grow. Achieve.
          </p>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex min-h-0 flex-col justify-center p-5 sm:p-8 md:p-10">
          <a
            href="/"
            className="mb-3 inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600"
          >
            <span aria-hidden="true">←</span> Back to home
          </a>

          <div className="mb-4">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Create account
            </h2>

            <p className="text-slate-500 mt-2">
              Enter your details to join ClassEnroll.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-2.5">

            {/* FULL NAME */}
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-sm font-semibold text-slate-700"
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
                className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400"
              />
            </div>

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
                className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400"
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
                  placeholder="Create a password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 pr-20 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-orange-600 hover:text-orange-700"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-sm font-semibold text-slate-700"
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
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 pr-20 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-orange-600 hover:text-orange-700"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-500 py-2.5 font-semibold text-white shadow-md transition duration-200 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          {/* LOGIN LINK */}
          <div className="mt-4 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{" "}
              <a
                href="/login"
                className="font-semibold text-orange-600 hover:text-orange-700"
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
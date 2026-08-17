import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, User } from "lucide-react";
import { Layout } from "../components/Layout";
import { Button } from "../components/Button";
import { ApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { push } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!username.trim()) next.username = "Enter your username.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await login(username.trim(), password);
      push({ variant: "success", title: "Welcome back", message: "You're signed in to the guild." });
      navigate("/dashboard");
    } catch (err) {
      push({
        variant: "error",
        title: "Couldn't sign in",
        message: err instanceof ApiError ? err.message : "Check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="mb-8 text-center">
            <svg width="40" height="40" viewBox="0 0 64 64" className="mx-auto mb-4">
              <circle cx="32" cy="32" r="30" fill="#12100B" />
              <circle cx="32" cy="32" r="26" fill="none" stroke="#C89A3B" strokeWidth="1.5" />
              <path d="M32 16 L38 28 L32 24 L26 28 Z" fill="#C89A3B" />
              <path d="M32 48 L26 36 L32 40 L38 36 Z" fill="#C89A3B" />
              <circle cx="32" cy="32" r="4" fill="#C89A3B" />
            </svg>
            <h1 className="font-display text-2xl font-semibold text-ink">Return to the guild</h1>
            <p className="mt-1.5 text-sm text-ink-faint">Sign in to continue your quests.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-md border border-parchment-400/15 bg-charcoal-800 p-6 shadow-lift">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-ink">Username</label>
              <div className="relative">
                <User size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="corvid.hale"
                  autoComplete="username"
                  className={`w-full rounded-sm border bg-charcoal-700 py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none ${
                    errors.username ? "border-crimson/50" : "border-parchment-400/20 focus:border-bronze/50"
                  }`}
                />
              </div>
              {errors.username && <p className="mt-1.5 text-xs text-crimson-light">{errors.username}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">Password</label>
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`w-full rounded-sm border bg-charcoal-700 py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none ${
                    errors.password ? "border-crimson/50" : "border-parchment-400/20 focus:border-bronze/50"
                  }`}
                />
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-crimson-light">{errors.password}</p>}
            </div>

            <Button type="submit" fullWidth loading={loading}>Sign in</Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-faint">
            New to the board?{" "}
            <Link to="/register" className="font-medium text-bronze-light hover:text-bronze">
              Join the guild
            </Link>
          </p>
        </motion.div>
      </div>
    </Layout>
  );
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, User } from "lucide-react";
import { Layout } from "../components/Layout";
import { Button } from "../components/Button";
import { ApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

interface FormState {
  username: string;
  password: string;
  confirmPassword: string;
}

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState<FormState>({ username: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Partial<FormState> = {};
    if (form.username.trim().length < 3) next.username = "Choose a username with at least 3 characters.";
    if (form.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (form.confirmPassword !== form.password) next.confirmPassword = "Passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await register(form.username.trim(), form.password);
      push({ variant: "success", title: "Guild membership granted", message: `Welcome, ${form.username}. Your adventure begins now.` });
      navigate("/dashboard");
    } catch (err) {
      push({
        variant: "error",
        title: "Couldn't create account",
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
            <h1 className="font-display text-2xl font-semibold text-ink">Join the guild</h1>
            <p className="mt-1.5 text-sm text-ink-faint">Create your adventurer profile to start claiming quests.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-md border border-parchment-400/15 bg-charcoal-800 p-6 shadow-lift">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-ink">Username</label>
              <div className="relative">
                <User size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  id="username"
                  type="text"
                  value={form.username}
                  onChange={(e) => set("username", e.target.value)}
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
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className={`w-full rounded-sm border bg-charcoal-700 py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none ${
                    errors.password ? "border-crimson/50" : "border-parchment-400/20 focus:border-bronze/50"
                  }`}
                />
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-crimson-light">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-ink">Confirm password</label>
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  id="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => set("confirmPassword", e.target.value)}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  className={`w-full rounded-sm border bg-charcoal-700 py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none ${
                    errors.confirmPassword ? "border-crimson/50" : "border-parchment-400/20 focus:border-bronze/50"
                  }`}
                />
              </div>
              {errors.confirmPassword && <p className="mt-1.5 text-xs text-crimson-light">{errors.confirmPassword}</p>}
            </div>

            <Button type="submit" fullWidth loading={loading}>Create account</Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-faint">
            Already an adventurer?{" "}
            <Link to="/login" className="font-medium text-bronze-light hover:text-bronze">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </Layout>
  );
}

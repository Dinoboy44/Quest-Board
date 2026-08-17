import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Coins, Info } from "lucide-react";
import { Layout } from "../components/Layout";
import { Button } from "../components/Button";
import { DifficultyBadge } from "../components/DifficultyBadge";
import { ApiError, createQuest } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { computeDifficulty, formatGold } from "../lib/progression";

interface FormState {
  title: string;
  description: string;
  reward: string;
  deadline: string; // datetime-local value
}

const initialState: FormState = { title: "", description: "", reward: "", deadline: "" };

export default function CreateQuest() {
  const navigate = useNavigate();
  const { push } = useToast();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.title.trim() || form.title.trim().length < 8) next.title = "Give your quest a specific title (8+ characters).";
    if (!form.description.trim() || form.description.trim().length < 40)
      next.description = "Describe the work in enough detail to scope it (40+ characters).";
    const rewardNum = Number(form.reward);
    if (!form.reward || Number.isNaN(rewardNum) || rewardNum <= 0) next.reward = "Enter a reward amount greater than 0.";
    if (!form.deadline) next.deadline = "Choose a deadline.";
    else if (new Date(form.deadline).getTime() < Date.now()) next.deadline = "Deadline must be in the future.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const created = await createQuest({
        title: form.title.trim(),
        description: form.description.trim(),
        reward: Number(form.reward),
        deadline: new Date(form.deadline).toISOString(),
      });
      push({ variant: "success", title: "Quest posted", message: `"${created.title}" is now live on the board.` });
      navigate(`/quests/${created.id}`);
    } catch (err) {
      push({
        variant: "error",
        title: "Couldn't post quest",
        message: err instanceof ApiError ? err.message : "Something went wrong.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const rewardPreview = Number(form.reward) || 0;

  return (
    <Layout>
      <div className="border-b border-parchment-400/10 bg-charcoal-900/40">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <span className="text-xs font-medium uppercase tracking-wider text-bronze-light">Post a contract</span>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">Create a new quest</h1>
          <p className="mt-2 max-w-xl text-sm text-ink-dim">
            Write it like a real scope of work. Specific quests attract stronger adventurers.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_300px]" noValidate>
          <div className="space-y-6">
            <Field label="Quest title" error={errors.title} htmlFor="title">
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Migrate Legacy Auth Service to OAuth2"
                className={inputClass(!!errors.title)}
              />
            </Field>

            <Field
              label="Description"
              error={errors.description}
              htmlFor="description"
              hint="Include scope, deliverables, and what success looks like — this is the only place adventurers see the details."
            >
              <textarea
                id="description"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Describe the scope, context, requirements, and what success looks like…"
                rows={10}
                className={inputClass(!!errors.description)}
              />
            </Field>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Reward (GLD)" error={errors.reward} htmlFor="reward">
                <div className="relative">
                  <Coins size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bronze-light" />
                  <input
                    id="reward"
                    type="number"
                    min={1}
                    value={form.reward}
                    onChange={(e) => set("reward", e.target.value)}
                    placeholder="1200"
                    className={`${inputClass(!!errors.reward)} pl-9`}
                  />
                </div>
              </Field>
              <Field label="Deadline" error={errors.deadline} htmlFor="deadline">
                <input
                  id="deadline"
                  type="datetime-local"
                  value={form.deadline}
                  onChange={(e) => set("deadline", e.target.value)}
                  className={inputClass(!!errors.deadline)}
                />
              </Field>
            </div>

            <Button type="submit" size="lg" loading={submitting} fullWidth className="sm:w-auto">
              Post Quest to the Board
            </Button>
          </div>

          {/* Live preview */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="mb-3 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-faint">
              <Info size={12} /> Live preview
            </p>
            <motion.div layout className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-5 shadow-lift">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-ink-faint">New quest</span>
                {rewardPreview > 0 && <DifficultyBadge difficulty={computeDifficulty(rewardPreview)} compact />}
              </div>
              <h3 className="mb-1.5 font-display text-lg font-semibold text-ink">
                {form.title || "Your quest title"}
              </h3>
              <p className="mb-4 line-clamp-4 text-sm text-ink-dim">
                {form.description || "Your full description will appear here."}
              </p>
              <div className="flex items-center justify-between border-t border-parchment-400/10 pt-3">
                <span className="flex items-center gap-1.5 font-mono text-base font-semibold text-bronze-light">
                  <Coins size={15} />
                  {rewardPreview > 0 ? formatGold(rewardPreview) : "—"} GLD
                </span>
                <span className="text-xs text-ink-faint">
                  {form.deadline ? new Date(form.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "No deadline set"}
                </span>
              </div>
            </motion.div>
          </div>
        </form>
      </div>
    </Layout>
  );
}

function inputClass(hasError: boolean) {
  return `w-full rounded-sm border bg-charcoal-800 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none ${
    hasError ? "border-crimson/50 focus:border-crimson" : "border-parchment-400/20 focus:border-bronze/50"
  }`;
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-faint">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-crimson-light">{error}</p>}
    </div>
  );
}

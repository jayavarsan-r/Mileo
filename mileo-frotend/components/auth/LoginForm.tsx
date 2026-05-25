"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: true },
  });

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });
      if (error) {
        if (/invalid/i.test(error.message)) {
          setFormError("Incorrect email or password.");
        } else {
          setFormError(error.message);
        }
        return;
      }
      router.push("/dashboard");
    } catch {
      setFormError("Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
      className="w-full max-w-[420px]"
    >
      <div className="flex justify-end mb-8">
        <Link href="/signup" className="text-[13px] text-[#888] hover:text-[#0A0A0A] transition-colors">
          New here? <span className="underline-offset-2 hover:underline">Sign up →</span>
        </Link>
      </div>

      <h1 className="font-display text-[36px] leading-tight text-[#0A0A0A]">Welcome back.</h1>
      <p className="mt-1.5 text-[15px] text-[#888]">Sign in to continue exploring.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <Field label="Email address" htmlFor="login-email" error={errors.email?.message}>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className={inputClass(!!errors.email)}
            {...register("email")}
          />
        </Field>

        <Field label="Password" htmlFor="login-password" error={errors.password?.message}>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className={inputClass(!!errors.password) + " pr-11"}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888] hover:text-[#0A0A0A]"
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="mt-1.5 flex justify-end">
            <button type="button" className="text-[12px] text-[#888] hover:text-[#0A0A0A] hover:underline">
              Forgot password?
            </button>
          </div>
        </Field>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input type="checkbox" className="peer sr-only" {...register("remember")} />
          <span className="w-4 h-4 rounded-[3px] border border-[#E0E0E0] grid place-items-center peer-checked:bg-[#0A0A0A] peer-checked:border-[#0A0A0A] transition-colors">
            <svg className="opacity-0 peer-checked:opacity-100" width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M1 5L4 8L9 2" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="text-[13px] text-[#888]">Remember me</span>
        </label>

        {formError ? (
          <motion.p
            initial={{ y: -4, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-[13px] text-[#D94F4F]"
          >
            {formError}
          </motion.p>
        ) : null}

        <PrimaryButton submitting={submitting}>Sign in</PrimaryButton>

        <Divider />

        <div className="grid grid-cols-2 gap-3">
          <OAuthButton label="Continue with Google" icon={<GoogleIcon />} />
          <OAuthButton label="Continue with GitHub" icon={<GithubIcon />} />
        </div>

        <p className="text-center text-[13px] text-[#888] pt-2">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-[#0A0A0A] hover:underline">
            Sign up →
          </Link>
        </p>
      </form>
    </motion.div>
  );
}

function inputClass(hasError: boolean): string {
  return [
    "w-full h-12 px-3.5 rounded-[8px] bg-white text-[#0A0A0A] text-[15px]",
    "border outline-none transition-colors",
    hasError ? "border-[#D94F4F]" : "border-[#E0E0E0] focus:border-[#0A0A0A]",
  ].join(" ");
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-[#0A0A0A] mb-1.5">
        {label}
      </label>
      {children}
      {error ? (
        <motion.p
          initial={{ y: -4, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mt-1.5 text-[12px] text-[#D94F4F]"
        >
          {error}
        </motion.p>
      ) : null}
    </div>
  );
}

export function PrimaryButton({
  children,
  submitting,
  disabled,
  onClick,
  type = "submit",
}: {
  children: React.ReactNode;
  submitting?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: "submit" | "button";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={submitting || disabled}
      className="w-full h-12 rounded-[8px] bg-[#0A0A0A] text-white text-[15px] font-medium transition-all duration-200 hover:bg-[#F5C842] hover:text-[#0A0A0A] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#0A0A0A] disabled:hover:text-white grid place-items-center"
    >
      {submitting ? <Spinner /> : children}
    </button>
  );
}

function Spinner() {
  return (
    <span
      className="inline-block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"
      aria-hidden="true"
    />
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="flex-1 h-px bg-[#E8E8E8]" />
      <span className="text-[12px] text-[#AAAAAA]">or continue with</span>
      <div className="flex-1 h-px bg-[#E8E8E8]" />
    </div>
  );
}

function OAuthButton({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <button
      type="button"
      className="h-11 px-3 rounded-[8px] border border-[#E0E0E0] bg-white hover:bg-[#FAFAFA] text-[13px] text-[#0A0A0A] flex items-center justify-center gap-2 transition-colors"
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.6-5.6C33.9 6.1 29.2 4 24 4 13 4 4 13 4 24s9 20 20 20c11 0 20-9 20-20 0-1.2-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3.1 0 5.8 1.2 7.9 3l5.6-5.6C33.9 6.1 29.2 4 24 4 16.3 4 9.7 8.4 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.8-2 13.3-5.2l-6.1-5.2c-2 1.4-4.5 2.4-7.2 2.4-5.3 0-9.7-3.4-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.1 5.2c-.4.4 6.7-4.9 6.7-14.8 0-1.2-.1-2.3-.4-3.5z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.8 10.9.6.1.8-.2.8-.5v-1.9c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.2 1.2.9-.3 1.9-.4 2.9-.4s2 .1 2.9.4c2.2-1.5 3.2-1.2 3.2-1.2.6 1.7.2 2.9.1 3.2.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5 4.5-1.5 7.8-5.8 7.8-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

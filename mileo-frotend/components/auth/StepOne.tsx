"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { PrimaryButton } from "./LoginForm";
import { PasswordStrength } from "./PasswordStrength";

export const stepOneSchema = z
  .object({
    name: z.string().min(2, "Tell us your name"),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(8, "Use at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type StepOneValues = z.infer<typeof stepOneSchema>;

export function StepOne({
  defaults,
  onNext,
}: {
  defaults: Partial<StepOneValues>;
  onNext: (v: StepOneValues) => void;
}) {
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<StepOneValues>({
    resolver: zodResolver(stepOneSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", ...defaults },
  });

  const password = watch("password");

  return (
    <motion.form
      key="step-one"
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -60, opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onSubmit={handleSubmit(onNext)}
      className="space-y-5"
      noValidate
    >
      <header>
        <h1 className="font-display text-[34px] text-[#0A0A0A] leading-tight">Let&apos;s get started.</h1>
        <p className="mt-1.5 text-[15px] text-[#888]">Create your Mileo account.</p>
      </header>

      <Field label="Full name" htmlFor="su-name" error={errors.name?.message}>
        <input id="su-name" type="text" autoComplete="name" className={inputClass(!!errors.name)} {...register("name")} />
      </Field>

      <Field label="Email address" htmlFor="su-email" error={errors.email?.message}>
        <input
          id="su-email"
          type="email"
          autoComplete="email"
          className={inputClass(!!errors.email)}
          {...register("email")}
        />
      </Field>

      <div>
        <label htmlFor="su-pw" className="block text-[13px] font-medium text-[#0A0A0A] mb-1.5">
          Password
        </label>
        <div className="relative">
          <input
            id="su-pw"
            type={showPw ? "text" : "password"}
            autoComplete="new-password"
            className={inputClass(!!errors.password) + " pr-11"}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888] hover:text-[#0A0A0A]"
            aria-label={showPw ? "Hide password" : "Show password"}
            tabIndex={-1}
          >
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password ? (
          <p className="mt-1.5 text-[12px] text-[#D94F4F]">{errors.password.message}</p>
        ) : (
          <PasswordStrength password={password ?? ""} />
        )}
      </div>

      <Field label="Confirm password" htmlFor="su-pw2" error={errors.confirmPassword?.message}>
        <div className="relative">
          <input
            id="su-pw2"
            type={showPw2 ? "text" : "password"}
            autoComplete="new-password"
            className={inputClass(!!errors.confirmPassword) + " pr-11"}
            {...register("confirmPassword")}
          />
          <button
            type="button"
            onClick={() => setShowPw2((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888] hover:text-[#0A0A0A]"
            aria-label={showPw2 ? "Hide password" : "Show password"}
            tabIndex={-1}
          >
            {showPw2 ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </Field>

      <PrimaryButton>Continue →</PrimaryButton>

      <p className="text-center text-[13px] text-[#888]">
        Already have an account?{" "}
        <Link href="/login" className="text-[#0A0A0A] hover:underline">
          Sign in
        </Link>
      </p>
    </motion.form>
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
      {error ? <p className="mt-1.5 text-[12px] text-[#D94F4F]">{error}</p> : null}
    </div>
  );
}

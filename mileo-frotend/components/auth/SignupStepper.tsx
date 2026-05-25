"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ProgressBar } from "./ProgressBar";
import { StepOne, type StepOneValues } from "./StepOne";
import { StepTwo, type StepTwoValues } from "./StepTwo";
import { StepThree } from "./StepThree";
import { supabase } from "@/lib/supabaseClient";
import { apiFetch, ApiError } from "@/lib/api";

interface SignupData {
  step1?: StepOneValues;
  step2?: StepTwoValues;
}

export function SignupStepper() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [data, setData] = useState<SignupData>({});
  const [submitting, setSubmitting] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);

  const firstName = (data.step1?.name ?? "").trim().split(/\s+/u)[0] ?? "";

  const finish = async () => {
    if (!data.step1 || !data.step2) return;
    setFinishError(null);
    setSubmitting(true);
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: data.step1.email,
        password: data.step1.password,
      });
      if (signUpError) {
        if (/registered|already/i.test(signUpError.message)) {
          setFinishError("Email already in use.");
        } else {
          setFinishError(signUpError.message);
        }
        return;
      }

      if (!signUpData.session) {
        // Email confirmations are enabled — sign in directly to get a session.
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: data.step1.email,
          password: data.step1.password,
        });
        if (signInError) {
          setFinishError(
            "Account created. Check your email to confirm before signing in.",
          );
          return;
        }
      }

      try {
        await apiFetch("/auth/bootstrap", {
          method: "POST",
          body: JSON.stringify({
            name: data.step1.name,
            rideType: data.step2.rideType,
            excitements: data.step2.excitements,
          }),
        });
      } catch (err) {
        if (err instanceof ApiError) {
          setFinishError(err.message);
        } else {
          setFinishError("Could not save your profile. Try again.");
        }
        return;
      }

      router.push("/dashboard");
    } catch {
      setFinishError("Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
      className="w-full max-w-[460px]"
    >
      <ProgressBar current={step} total={3} />

      <div className="mt-8 relative min-h-[480px] overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {step === 1 && (
            <StepOne
              key="s1"
              defaults={data.step1 ?? {}}
              onNext={(v) => {
                setData((d) => ({ ...d, step1: v }));
                setStep(2);
              }}
            />
          )}
          {step === 2 && (
            <StepTwo
              key="s2"
              firstName={firstName}
              defaults={data.step2 ?? {}}
              onBack={() => setStep(1)}
              onNext={(v) => {
                setData((d) => ({ ...d, step2: v }));
                setStep(3);
              }}
            />
          )}
          {step === 3 && (
            <StepThree
              key="s3"
              firstName={firstName}
              submitting={submitting}
              errorMessage={finishError}
              onBack={() => setStep(2)}
              onFinish={finish}
            />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

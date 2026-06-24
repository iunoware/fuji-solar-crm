"use client";

import axios from "axios";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

type Step = "email" | "code" | "reset" | "done";

function getAxiosErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || error.response?.data?.message || fallback;
  }

  return fallback;
}

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("email");

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const [resetToken, setResetToken] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRequestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsSubmitting(true);

      const res = await axios.post("/api/auth/forgot-password/request-code", {
        email: email.trim(),
      });

      toast.success(res.data.message || "Reset code sent");
      setStep("code");
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to send reset code"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsSubmitting(true);

      const res = await axios.post("/api/auth/forgot-password/verify-code", {
        email: email.trim(),
        code: code.trim(),
      });

      setResetToken(res.data.resetToken);
      toast.success("Code verified successfully");
      setStep("reset");
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to verify code"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await axios.post("/api/auth/forgot-password/reset", {
        resetToken,
        newPassword,
      });

      toast.success(res.data.message || "Password reset successfully");

      setNewPassword("");
      setConfirmPassword("");
      setStep("done");
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to reset password"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
          <LockKeyhole className="h-7 w-7 text-red-600" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900">Forgot Password?</h1>

        {step === "email" && (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              City Admins and Site Engineers must contact their Super Admin to change
              their password.
              <br />
              <span className="text-gray-700 font-bold">
                Super Admins can enter their registered email address below{" "}
              </span>
              to receive a password reset code.
            </p>

            <form
              onSubmit={handleRequestCode}
              className="mt-6 flex flex-col gap-4 text-left"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Email</label>

                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter Super Admin email"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-[#1d6fa4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d6fa4]/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Sending..." : "Send Reset Code"}
              </button>
            </form>
          </>
        )}

        {step === "code" && (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              If this email belongs to a Super Admin, a reset code has been sent. Enter
              the 6-digit code below.
            </p>

            <form
              onSubmit={handleVerifyCode}
              className="mt-6 flex flex-col gap-4 text-left"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Reset Code</label>

                <input
                  type="text"
                  value={code}
                  maxLength={6}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit code"
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-center text-lg font-bold tracking-[0.4em] text-slate-900 outline-none focus:border-red-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-[#1d6fa4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d6fa4]/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Verifying..." : "Verify Code"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setCode("");
                  setStep("email");
                }}
                className="text-center text-xs font-semibold text-slate-500 hover:text-slate-700"
              >
                Change email
              </button>
            </form>
          </>
        )}

        {step === "reset" && (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Code verified. Set your new password below.
            </p>

            <form
              onSubmit={handleResetPassword}
              className="mt-6 flex flex-col gap-4 text-left"
            >
              <PasswordInput
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
                showPassword={showNewPassword}
                setShowPassword={setShowNewPassword}
                placeholder="Enter new password"
              />

              <PasswordInput
                label="Confirm Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                showPassword={showConfirmPassword}
                setShowPassword={setShowConfirmPassword}
                placeholder="Confirm new password"
              />

              <p className="text-xs text-slate-400">
                Password must be at least 8 characters, contain one number, and one
                special character.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-[#1d6fa4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d6fa4]/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          </>
        )}

        {step === "done" && (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Your password has been reset successfully. You can now login with your new
              password.
            </p>

            <Link
              href="/login"
              className="mt-6 inline-flex rounded-xl bg-[#1d6fa4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d6fa4]/90"
            >
              Back to login
            </Link>
          </>
        )}

        {/* simple back to login button without any border or bg */}
        {step !== "done" && (
          <Link
            href="/login"
            className="mt-6 inline-flex text-sm font-semibold text-red-600 transition hover:text-red-700"
          >
            Back to login
          </Link>
        )}
      </div>
    </main>
  );
}

type PasswordInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  showPassword: boolean;
  setShowPassword: (value: boolean) => void;
  placeholder: string;
};

function PasswordInput({
  label,
  value,
  onChange,
  showPassword,
  setShowPassword,
  placeholder,
}: PasswordInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-slate-700">{label}</label>

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 px-3 py-3 pr-10 text-sm text-slate-900 outline-none focus:border-red-500"
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

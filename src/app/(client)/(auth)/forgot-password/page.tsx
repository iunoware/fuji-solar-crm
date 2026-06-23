import Link from "next/link";
import { LockKeyhole } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
          <LockKeyhole className="h-7 w-7 text-red-600" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900">Forgot Password?</h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          If you forgot your password,{" "}
          <span className="font-bold text-gray-600">
            please contact your administrator or the Fuji CRM technical support team.{" "}
          </span>
          User password resets are handled securely from the admin settings panel.
        </p>

        <Link
          href="/login"
          className="mt-6 inline-flex rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Back to login
        </Link>
      </div>
    </main>
  );
}

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

export default function ForgotPassword({ onBack }) {
  const [view, setView] = useState("forgot");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@gmail\.com$/i.test(trimmed)) {
      setError("Please enter a valid @gmail.com email address.");
      return;
    }

    if (isSupabaseConfigured && supabase) {
      setLoading(true);
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        trimmed,
        { redirectTo: `${window.location.origin}/reset-password` }
      );
      setLoading(false);
      if (resetError) {
        setError(resetError.message || "Could not send reset email.");
        return;
      }
    }
    setView("sent");
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-8 shadow-sm">
        {view === "forgot" ? (
          <form onSubmit={handleSubmit} noValidate>
            <h1 className="font-heading text-2xl font-semibold text-[#09090B]">
              Reset password
            </h1>
            <p className="mt-2 text-sm text-[#4B5563] mb-6">
              {isSupabaseConfigured
                ? "Enter your registered @gmail.com address and we will send you a link to reset your password."
                : "Enter your registered @gmail.com address. Password reset emails will send once Supabase is configured."}
            </p>
            <div className="mb-4">
              <label className="qr-label" htmlFor="fp-email">
                Email Address
              </label>
              <input
                id="fp-email"
                type="email"
                className="qr-input"
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {error && (
              <div className="qr-alert-error mb-4" role="alert">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-md bg-[#09090B] text-white text-sm font-semibold hover:bg-[#27272A] disabled:opacity-60 transition-colors"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="mt-2.5 w-full h-10 rounded-md border border-[#D1D5DB] bg-white text-[#09090B] text-sm font-medium hover:bg-[#F3F4F6] transition-colors"
            >
              Back to Login
            </button>
          </form>
        ) : (
          <div className="text-center">
            <CheckCircle2 size={40} strokeWidth={1.5} className="mx-auto text-[#15803D] mb-3" />
            <h1 className="font-heading text-xl font-semibold text-[#09090B]">
              Check your inbox
            </h1>
            <p className="mt-2 text-sm text-[#4B5563] mb-6">
              {isSupabaseConfigured
                ? <>A password reset link has been sent to <strong>{email}</strong>.</>
                : <>Preview mode: add your Supabase keys in <code>.env</code> to send a real reset link to <strong>{email}</strong>.</>}
            </p>
            <button
              type="button"
              onClick={onBack}
              className="w-full h-11 rounded-md bg-[#09090B] text-white text-sm font-semibold hover:bg-[#27272A] transition-colors"
            >
              Back to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

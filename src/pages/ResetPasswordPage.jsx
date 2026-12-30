import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import AuthLayout, { PasswordRequirements } from "../components/AuthLayout";
import { isPasswordStrong } from "../utils/authValidation";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

export default function ResetPasswordPage() {
  const routerNavigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isPasswordStrong(password)) {
      setError("Password must meet all requirements listed below.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Enter the correct password.");
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError("Supabase is not configured. Check your .env keys.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        setError(
          updateErr.message ||
            "Your reset link may have expired. Please request a new one.",
        );
        return;
      }
      setDone(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout visualPosition="right" variant="login">
      {done ? (
        <div style={{ textAlign: "center", padding: "12px 0" }}>
          <CheckCircle2
            size={44}
            strokeWidth={1.6}
            style={{ color: "#15803D", margin: "0 auto 12px" }}
          />
          <h1 className="auth-heading">Password updated</h1>
          <p className="auth-subtitle" style={{ marginBottom: 22 }}>
            Your new password is saved. You can now log in with your updated
            credentials.
          </p>
          <button
            type="button"
            className="auth-primary-btn"
            onClick={() => routerNavigate("/login", { replace: true })}
          >
            Continue to Login
          </button>
        </div>
      ) : (
        <>
          <h1 className="auth-heading">Set new password</h1>
          <p className="auth-subtitle">
            Choose a strong password for your QuickRent account.
          </p>

          {error && (
            <div className="auth-error-banner" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label className="auth-label" htmlFor="reset-password">
                New Password *
              </label>
              <div className="auth-input-wrap">
                <input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="auth-input auth-input-pw"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-pw-btn"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((p) => !p)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <PasswordRequirements password={password} />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="reset-confirm">
                Confirm New Password *
              </label>
              <div className="auth-input-wrap">
                <input
                  id="reset-confirm"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  className="auth-input auth-input-pw"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-pw-btn"
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  onClick={() => setShowConfirm((p) => !p)}
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {confirmPassword.length > 0 && (
                <div
                  role="status"
                  style={{
                    marginTop: 6,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: "0.78rem",
                    fontWeight: 500,
                    color: password === confirmPassword ? "#15803D" : "#B91C1C",
                  }}
                >
                  {password === confirmPassword ? (
                    <>
                      <CheckCircle2 size={14} strokeWidth={2} />
                      <span>Passwords match</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={14} strokeWidth={2} />
                      <span>
                        Passwords do not match. Enter the correct password.
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="auth-primary-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="auth-spin" />
                  <span>Updating password...</span>
                </>
              ) : (
                "Update Password"
              )}
            </button>
          </form>

          <p className="auth-switch-text">
            Link expired?{" "}
            <Link to="/forgot-password" className="auth-link">
              Request a new reset link
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}

import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  KeyRound,
  Package,
  CheckCircle2,
} from "lucide-react";
import AuthLayout, { PasswordRequirements } from "../components/AuthLayout";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { GMAIL_REGEX, isPasswordStrong } from "../utils/authValidation";
import { useAuth } from "../context/AuthContext";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { mapProfile } from "../lib/mappers";

const ACCOUNTS_KEY = "qr_accounts";

function getAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveAccount(account) {
  try {
    const filtered = getAccounts().filter(
      (a) => a.email?.toLowerCase() !== account.email.toLowerCase()
    );
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...filtered, account]));
  } catch {
    // Ignore storage errors
  }
}

export default function SignupPage() {
  const { handleSignup } = useAuth();
  const routerNavigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [form, setForm] = useState({
    role: "renter",
    name: "",
    phone: "",
    email: "",
    city: "",
    password: "",
    confirmPassword: "",
    agreed: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmationMsg, setConfirmationMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const update = (key, value) => {
    const nextValue =
      key === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setForm((prev) => ({ ...prev, [key]: nextValue }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setConfirmationMsg("");
    const nextErrors = {};
    const trimmedEmail = form.email.trim().toLowerCase();

    if (!form.name.trim()) nextErrors.name = "Full name is required.";
    if (!/^[0-9]{10}$/.test(form.phone)) {
      nextErrors.phone = "Enter a valid 10-digit phone number.";
    }
    if (!trimmedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!GMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Only @gmail.com email addresses are allowed.";
    }
    if (!isPasswordStrong(form.password)) {
      nextErrors.password =
        "Password must meet all requirements listed below.";
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (!form.agreed) {
      nextErrors.agreed = "You must agree to the Terms and Privacy Policy.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password: form.password,
          options: {
            data: {
              full_name: form.name.trim(),
              phone: form.phone,
              city: form.city.trim(),
              role: form.role,
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message || "Could not create account.");
          return;
        }
        if (!data.session) {
          setConfirmationMsg(
            `Account created! Check ${trimmedEmail} to verify your email, then log in.`
          );
          return;
        }
        handleSignup(mapProfile(null, data.user));
        routerNavigate(redirectTo, { replace: true });
        return;
      }

      const existing = getAccounts().find(
        (a) => a.email?.toLowerCase() === trimmedEmail
      );
      if (existing) {
        setError("An account with this email already exists. Please log in.");
        return;
      }

      const newUser = {
        id: Date.now(),
        role: form.role,
        name: form.name.trim(),
        phone: form.phone,
        email: trimmedEmail,
        city: form.city.trim(),
        joinedDate: new Date().toLocaleDateString("en-IN"),
      };
      // Local account store fallback until .env keys are added
      saveAccount({ ...newUser, password: form.password });
      handleSignup(newUser);
      routerNavigate(redirectTo, { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout visualPosition="left" variant="signup">
      <style>{`
        .signup-role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 16px;
        }
        .signup-role-card {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 11px 12px;
          border-radius: 6px;
          border: 1px solid #d1d5db;
          background: #ffffff;
          text-align: left;
          cursor: pointer;
          transition: border-color 0.15s ease, background-color 0.15s ease;
        }
        .signup-role-card:hover {
          border-color: #9ca3af;
        }
        .signup-role-card.active {
          border-color: #09090b;
          background: #f4f4f5;
        }
        .signup-role-icon {
          color: #6b7280;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .signup-role-card.active .signup-role-icon {
          color: #09090b;
        }
        .signup-role-title {
          display: block;
          font-size: 0.86rem;
          font-weight: 600;
          color: #111827;
        }
        .signup-role-desc {
          display: block;
          font-size: 0.74rem;
          color: #6b7280;
          margin-top: 1px;
        }
        .signup-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .signup-consent {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          font-size: 0.82rem;
          color: #374151;
          line-height: 1.45;
          margin: 4px 0 18px;
          cursor: pointer;
        }
        .signup-consent input {
          width: 16px;
          height: 16px;
          margin-top: 2px;
          accent-color: #09090b;
          cursor: pointer;
          flex-shrink: 0;
        }
        @media (max-width: 520px) {
          .signup-row-2,
          .signup-role-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <h1 className="auth-heading">Sign up</h1>
      <p className="auth-subtitle">
        Create your account to rent or list items locally.
      </p>

      {error && (
        <div className="auth-error-banner" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {confirmationMsg && (
        <div
          role="status"
          style={{
            marginBottom: 14,
            padding: "10px 12px",
            borderRadius: 6,
            border: "1px solid #bbf7d0",
            background: "#f0fdf4",
            color: "#15803d",
            fontSize: "0.84rem",
          }}
        >
          {confirmationMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-field" style={{ marginBottom: 4 }}>
          <span className="auth-label">Account type</span>
          <div className="signup-role-grid" role="group" aria-label="Account type">
            <button
              type="button"
              className={`signup-role-card ${form.role === "renter" ? "active" : ""}`}
              aria-pressed={form.role === "renter"}
              onClick={() => update("role", "renter")}
            >
              <KeyRound size={17} className="signup-role-icon" />
              <span>
                <span className="signup-role-title">Rent items</span>
                <span className="signup-role-desc">Browse and book locally</span>
              </span>
            </button>
            <button
              type="button"
              className={`signup-role-card ${form.role === "lister" ? "active" : ""}`}
              aria-pressed={form.role === "lister"}
              onClick={() => update("role", "lister")}
            >
              <Package size={17} className="signup-role-icon" />
              <span>
                <span className="signup-role-title">List items</span>
                <span className="signup-role-desc">Rent out and borrow</span>
              </span>
            </button>
          </div>
        </div>

        <div className="signup-row-2">
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-name">
              Full Name *
            </label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              className="auth-input"
              placeholder="Rahul Sharma"
              value={form.name}
              aria-invalid={Boolean(fieldErrors.name)}
              onChange={(e) => update("name", e.target.value)}
            />
            {fieldErrors.name && (
              <div className="auth-field-err">{fieldErrors.name}</div>
            )}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-phone">
              Phone *
            </label>
            <input
              id="signup-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              className="auth-input"
              placeholder="10-digit mobile number"
              value={form.phone}
              aria-invalid={Boolean(fieldErrors.phone)}
              onChange={(e) => update("phone", e.target.value)}
            />
            {fieldErrors.phone && (
              <div className="auth-field-err">{fieldErrors.phone}</div>
            )}
          </div>
        </div>

        <div className="signup-row-2">
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-email">
              Email Address *
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              className="auth-input"
              placeholder="you@gmail.com"
              value={form.email}
              aria-invalid={Boolean(fieldErrors.email)}
              onChange={(e) => update("email", e.target.value)}
            />
            {fieldErrors.email && (
              <div className="auth-field-err">{fieldErrors.email}</div>
            )}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-city">
              City
            </label>
            <input
              id="signup-city"
              name="city"
              type="text"
              autoComplete="address-level2"
              className="auth-input"
              placeholder="Pune"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
            />
          </div>
        </div>

        <div className="signup-row-2">
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-password">
              Password *
            </label>
            <div className="auth-input-wrap">
              <input
                id="signup-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className="auth-input auth-input-pw"
                placeholder="Min 8 characters"
                value={form.password}
                aria-invalid={Boolean(fieldErrors.password)}
                onChange={(e) => update("password", e.target.value)}
              />
              <button
                type="button"
                className="auth-pw-btn"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {fieldErrors.password && (
              <div className="auth-field-err">{fieldErrors.password}</div>
            )}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-confirm">
              Confirm Password *
            </label>
            <div className="auth-input-wrap">
              <input
                id="signup-confirm"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                className="auth-input auth-input-pw"
                placeholder="Repeat password"
                value={form.confirmPassword}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                onChange={(e) => update("confirmPassword", e.target.value)}
              />
              <button
                type="button"
                className="auth-pw-btn"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {form.confirmPassword.length > 0 && (
              <div
                role="status"
                style={{
                  marginTop: 6,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: "0.78rem",
                  fontWeight: 500,
                  color:
                    form.password === form.confirmPassword
                      ? "#15803D"
                      : "#B91C1C",
                }}
              >
                {form.password === form.confirmPassword ? (
                  <>
                    <CheckCircle2 size={14} strokeWidth={2} />
                    <span>Passwords match</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={14} strokeWidth={2} />
                    <span>Passwords do not match. Enter the correct password.</span>
                  </>
                )}
              </div>
            )}
            {fieldErrors.confirmPassword && form.confirmPassword.length === 0 && (
              <div className="auth-field-err">
                {fieldErrors.confirmPassword}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: -8, marginBottom: 14 }}>
          <PasswordRequirements password={form.password} />
        </div>

        <label className="signup-consent" htmlFor="signup-consent">
          <input
            id="signup-consent"
            type="checkbox"
            checked={form.agreed}
            aria-invalid={Boolean(fieldErrors.agreed)}
            onChange={(e) => update("agreed", e.target.checked)}
          />
          <span>
            I agree to all the{" "}
            <Link to="/terms" className="auth-link">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link to="/privacy-policy" className="auth-link">
              Privacy Policy
            </Link>
          </span>
        </label>
        {fieldErrors.agreed && (
          <div className="auth-field-err" style={{ marginTop: -12, marginBottom: 14 }}>
            {fieldErrors.agreed}
          </div>
        )}

        <button type="submit" className="auth-primary-btn" disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={17} className="auth-spin" />
              <span>Creating account...</span>
            </>
          ) : (
            "Create account"
          )}
        </button>
      </form>

      <GoogleAuthButton
        label="Sign up with Google"
        redirectTo={redirectTo}
        onError={setError}
      />

      <p className="auth-switch-text">
        Already have an account?{" "}
        <Link to="/login" state={{ from: redirectTo }} className="auth-link">
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}




import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import AuthLayout, { PasswordRequirements } from "../components/AuthLayout";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { GMAIL_REGEX, isPasswordStrong } from "../utils/authValidation";
import { useAuth } from "../context/AuthContext";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { mapProfile } from "../lib/mappers";

const ACCOUNTS_KEY = "qr_accounts";

function findAccount(email) {
  try {
    const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || [];
    return (
      accounts.find((a) => a.email?.toLowerCase() === email.toLowerCase()) ||
      null
    );
  } catch {
    return null;
  }
}

export default function LoginPage() {
  const { handleLogin } = useAuth();
  const routerNavigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const nextFieldErrors = {};
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      nextFieldErrors.email = "Email is required.";
    } else if (!GMAIL_REGEX.test(trimmedEmail)) {
      nextFieldErrors.email = "Only @gmail.com email addresses are allowed.";
    }

    if (!password) {
      nextFieldErrors.password = "Password is required.";
    } else if (!isPasswordStrong(password)) {
      nextFieldErrors.password =
        "Password must meet all requirements listed below.";
    }

    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) return;

    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: signInError } =
          await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          });
        if (signInError) {
          setError(signInError.message || "Incorrect email or password.");
          return;
        }
        const { data: profileRow } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        handleLogin(mapProfile(profileRow, data.user), {
          remember: rememberMe,
        });
        routerNavigate(redirectTo, { replace: true });
        return;
      }

      const account = findAccount(trimmedEmail);
      if (!account) {
        setError("No account found with this email. Please sign up first.");
        return;
      }
      if (account.password !== password) {
        setError("Incorrect email or password. Please try again.");
        return;
      }

      const { password: _unusedPassword, ...safeUser } = account;
      void _unusedPassword;
      handleLogin(safeUser, { remember: rememberMe });
      routerNavigate(redirectTo, { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout visualPosition="right" variant="login">
      <style>{`
        .login-utility-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 2px 0 22px;
          font-size: 0.85rem;
        }
        .login-remember {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #374151;
          cursor: pointer;
          user-select: none;
        }
        .login-remember input {
          width: 16px;
          height: 16px;
          accent-color: #09090b;
          cursor: pointer;
        }
        .login-forgot-link {
          color: #09090b;
          font-weight: 500;
          text-decoration: none;
        }
        .login-forgot-link:hover {
          text-decoration: underline;
        }
      `}</style>

      <h1 className="auth-heading">Login</h1>
      <p className="auth-subtitle">Login to access your QuickRent account.</p>

      {error && (
        <div className="auth-error-banner" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label className="auth-label" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            className="auth-input"
            placeholder="you@gmail.com"
            value={email}
            aria-invalid={Boolean(fieldErrors.email)}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: "" }));
              }
            }}
          />
          {fieldErrors.email && (
            <div className="auth-field-err">{fieldErrors.email}</div>
          )}
        </div>

        <div className="auth-field">
          <label className="auth-label" htmlFor="login-password">
            Password
          </label>
          <div className="auth-input-wrap">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="auth-input auth-input-pw"
              placeholder="Enter your password"
              value={password}
              aria-invalid={Boolean(fieldErrors.password)}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: "" }));
                }
              }}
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
          <PasswordRequirements password={password} />
        </div>

        <div className="login-utility-row">
          <label className="login-remember" htmlFor="login-remember">
            <input
              id="login-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password" className="login-forgot-link">
            Forgot Password
          </Link>
        </div>

        <button type="submit" className="auth-primary-btn" disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={17} className="auth-spin" />
              <span>Logging in...</span>
            </>
          ) : (
            "Login"
          )}
        </button>
      </form>

      <GoogleAuthButton
        label="Continue with Google"
        redirectTo={redirectTo}
        onError={setError}
      />

      <p className="auth-switch-text">
        Don&apos;t have an account?{" "}
        <Link to="/signup" state={{ from: redirectTo }} className="auth-link">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
}

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.59H1.28a12 12 0 0 0 0 10.82l4.01-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.59L5.29 9.7C6.23 6.86 8.88 4.75 12 4.75z"
      />
    </svg>
  );
}

export default function GoogleAuthButton({ label = "Continue with Google", redirectTo = "/", onError }) {
  const [loading, setLoading] = useState(false);

  const handleGoogleAuth = async () => {
    if (onError) onError("");
    if (!isSupabaseConfigured || !supabase) {
      if (onError) {
        onError("Add your Supabase keys in .env to enable Google sign-in.");
      }
      return;
    }

    setLoading(true);
    try {
      const target =
        typeof redirectTo === "string" && redirectTo.startsWith("/")
          ? `${window.location.origin}${redirectTo}`
          : window.location.origin;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: target,
        },
      });
      if (error && onError) {
        onError(error.message || "Google sign-in failed. Please try again.");
      }
    } catch (err) {
      if (onError) {
        onError(err?.message || "Google sign-in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: 16 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <span style={{ flex: 1, height: 1, background: "#E5E7EB" }} />
        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 500,
            color: "#6B7280",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          or
        </span>
        <span style={{ flex: 1, height: 1, background: "#E5E7EB" }} />
      </div>

      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={loading}
        style={{
          width: "100%",
          height: 44,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          borderRadius: 6,
          border: "1px solid #D1D5DB",
          background: "#FFFFFF",
          color: "#09090B",
          fontSize: "0.9rem",
          fontWeight: 500,
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.7 : 1,
          transition: "background-color 0.15s ease, border-color 0.15s ease",
        }}
        onMouseEnter={(e) => {
          if (!loading) {
            e.currentTarget.style.background = "#F9FAFB";
            e.currentTarget.style.borderColor = "#9CA3AF";
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "#FFFFFF";
          e.currentTarget.style.borderColor = "#D1D5DB";
        }}
      >
        {loading ? (
          <Loader2 size={17} className="auth-spin" />
        ) : (
          <GoogleIcon />
        )}
        <span>{loading ? "Redirecting to Google..." : label}</span>
      </button>
    </div>
  );
}

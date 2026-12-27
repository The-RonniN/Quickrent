import { Link } from "react-router-dom";
import { ShieldCheck, Check, Circle } from "lucide-react";
import authLoginImg from "../assets/auth-login.png";
import authSignupImg from "../assets/auth-signup.png";
import { getPasswordChecks } from "../utils/authValidation";

export function PasswordRequirements({ password }) {
  const checks = getPasswordChecks(password);
  const allMet = checks.every((c) => c.met);

  return (
    <ul
      className="auth-pw-rules"
      aria-live="polite"
      aria-label="Password requirements"
    >
      {checks.map((rule) => (
        <li
          key={rule.id}
          className={`auth-pw-rule ${rule.met ? "met" : ""}`}
        >
          {rule.met ? (
            <Check size={14} strokeWidth={2.5} aria-hidden="true" />
          ) : (
            <Circle size={13} strokeWidth={2} aria-hidden="true" />
          )}
          <span>{rule.label}</span>
        </li>
      ))}
      {password.length > 0 && allMet && (
        <li className="auth-pw-rule met auth-pw-complete">
          All password requirements met
        </li>
      )}
    </ul>
  );
}

export default function AuthLayout({
  visualPosition = "right",
  variant = "login",
  children,
}) {
  const activeSlide = variant === "login" ? 0 : 1;
  const sideImage = variant === "login" ? authLoginImg : authSignupImg;
  const sideAlt =
    variant === "login"
      ? "Hand holding smartphone with security shield and lock"
      : "Hand interacting with account registration screen on smartphone";

  return (
    <div className="auth-page-shell">
      <style>{`
        .auth-page-shell {
          min-height: 100dvh;
          width: 100%;
          background: #ffffff;
          font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
          color: #111827;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 32px;
          overflow-x: hidden;
        }
        .auth-page-grid {
          width: 100%;
          max-width: 1180px;
          min-height: min(720px, calc(100dvh - 48px));
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 56px;
          align-items: center;
        }
        .auth-page-grid.visual-left .auth-form-col {
          order: 2;
        }
        .auth-page-grid.visual-left .auth-visual-col {
          order: 1;
        }
        .auth-form-col {
          width: 100%;
          max-width: 480px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
        }
        .auth-brand-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          font-family: 'Onest', system-ui, -apple-system, sans-serif;
          font-weight: 700;
          font-size: 1.2rem;
          color: #111827;
          letter-spacing: -0.02em;
          width: fit-content;
          margin-bottom: 28px;
        }
        .auth-brand-mark {
          width: 30px;
          height: 30px;
          border-radius: 6px;
          background: #09090b;
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .auth-heading {
          font-family: 'Onest', system-ui, -apple-system, sans-serif;
          font-size: 2rem;
          font-weight: 700;
          color: #111827;
          letter-spacing: -0.025em;
          line-height: 1.2;
          margin-bottom: 8px;
        }
        .auth-subtitle {
          font-size: 0.94rem;
          color: #6b7280;
          line-height: 1.5;
          margin-bottom: 22px;
        }
        .auth-error-banner {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 11px 14px;
          border-radius: 6px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.86rem;
          line-height: 1.45;
          margin-bottom: 18px;
        }
        .auth-field {
          margin-bottom: 15px;
        }
        .auth-label {
          display: block;
          font-size: 0.82rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 6px;
        }
        .auth-input-wrap {
          position: relative;
        }
        .auth-input {
          width: 100%;
          height: 44px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          background: #ffffff;
          color: #111827;
          font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
          font-size: 0.92rem;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .auth-input:-webkit-autofill,
        .auth-input:-webkit-autofill:hover,
        .auth-input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px #ffffff inset;
          -webkit-text-fill-color: #111827;
        }
        .auth-input::placeholder {
          color: #9ca3af;
        }
        .auth-input:focus {
          border-color: #09090b;
          box-shadow: 0 0 0 3px rgba(9, 9, 11, 0.12);
        }
        .auth-input[aria-invalid="true"] {
          border-color: #dc2626;
        }
        .auth-input[aria-invalid="true"]:focus {
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.12);
        }
        .auth-input-pw {
          padding-right: 42px;
        }
        .auth-pw-btn {
          position: absolute;
          top: 50%;
          right: 6px;
          transform: translateY(-50%);
          width: 32px;
          height: 32px;
          border: none;
          background: transparent;
          color: #6b7280;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .auth-pw-btn:hover {
          color: #111827;
          background: #f3f4f6;
        }
        .auth-field-err {
          font-size: 0.78rem;
          color: #dc2626;
          margin-top: 5px;
        }
        .auth-pw-rules {
          list-style: none;
          margin: 8px 0 0;
          padding: 10px 12px;
          border-radius: 6px;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .auth-pw-rule {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 0.78rem;
          color: #6b7280;
          transition: color 0.15s ease;
        }
        .auth-pw-rule.met {
          color: #15803d;
          font-weight: 500;
        }
        .auth-pw-complete {
          margin-top: 2px;
          padding-top: 5px;
          border-top: 1px solid #e5e7eb;
          font-size: 0.76rem;
        }
        .auth-primary-btn {
          width: 100%;
          height: 44px;
          border: none;
          border-radius: 6px;
          background: #09090b;
          color: #ffffff;
          font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
          font-size: 0.94rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: background-color 0.15s ease;
        }
        .auth-primary-btn:hover:not(:disabled) {
          background: #27272a;
        }
        .auth-primary-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .auth-spin {
          animation: authSpin 0.8s linear infinite;
        }
        @keyframes authSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .auth-switch-text {
          margin-top: 18px;
          text-align: center;
          font-size: 0.88rem;
          color: #4b5563;
        }
        .auth-link {
          color: #09090b;
          font-weight: 600;
          text-decoration: none;
        }
        .auth-link:hover {
          text-decoration: underline;
        }
        .auth-visual-col {
          width: 100%;
          height: 100%;
          min-height: 540px;
          max-height: 680px;
          background: #f3f4f6;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 36px 28px 28px;
          overflow: hidden;
        }
        .auth-side-image {
          width: 100%;
          max-width: 340px;
          max-height: 440px;
          object-fit: contain;
          display: block;
          user-select: none;
        }
        .auth-indicators {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 28px;
        }
        .auth-ind-bar {
          height: 6px;
          width: 8px;
          border-radius: 4px;
          background: #d1d5db;
        }
        .auth-ind-bar.active {
          width: 24px;
          background: #09090b;
        }
        @media (max-width: 1023px) {
          .auth-page-shell {
            padding: 32px 20px;
            align-items: flex-start;
          }
          .auth-page-grid {
            grid-template-columns: 1fr;
            min-height: auto;
            gap: 0;
          }
          .auth-visual-col {
            display: none;
          }
          .auth-form-col {
            max-width: 460px;
          }
          .auth-brand-link {
            margin-bottom: 24px;
          }
        }
        @media (max-width: 480px) {
          .auth-heading {
            font-size: 1.7rem;
          }
        }
      `}</style>

      <div
        className={`auth-page-grid ${
          visualPosition === "left" ? "visual-left" : "visual-right"
        }`}
      >
        <div className="auth-form-col">
          <Link to="/" className="auth-brand-link">
            <span className="auth-brand-mark" aria-hidden="true">
              <ShieldCheck size={17} strokeWidth={2.2} />
            </span>
            <span>QuickRent</span>
          </Link>
          {children}
        </div>

        <aside className="auth-visual-col" aria-label="QuickRent illustration">
          <img
            src={sideImage}
            alt={sideAlt}
            className="auth-side-image"
          />
          <div className="auth-indicators" aria-hidden="true">
            <span className={`auth-ind-bar ${activeSlide === 0 ? "active" : ""}`} />
            <span className={`auth-ind-bar ${activeSlide === 1 ? "active" : ""}`} />
            <span className="auth-ind-bar" />
          </div>
        </aside>
      </div>
    </div>
  );
}

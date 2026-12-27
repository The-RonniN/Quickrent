export const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

export function getPasswordChecks(password) {
  return [
    {
      id: "length",
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      id: "upper",
      label: "At least 1 uppercase letter (A-Z)",
      met: /[A-Z]/.test(password),
    },
    {
      id: "special",
      label: "At least 1 special character (!@#$%^&*)",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function isPasswordStrong(password) {
  return getPasswordChecks(password).every((rule) => rule.met);
}

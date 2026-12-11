"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import AuthShell, {
  FormError,
  SubmitButton,
  authLinkClass,
} from "@/components/auth/AuthShell";
import Field from "@/components/auth/Field";
import PageLoader from "@/components/PageLoader";
import PasswordRules, {
  isStrongPassword,
} from "@/components/auth/PasswordRules";

const emptyForm = {
  name: "",
  username: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
};

type FormData = typeof emptyForm;
type FieldName = keyof FormData | "terms";
type FieldErrors = Partial<Record<FieldName, string>>;

// Same rules as /api/auth/register.
const isUsername = (value: string) => /^[a-zA-Z0-9_]{3,30}$/.test(value);
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const isPhone = (value: string) =>
  /^[\+]?[1-9][\d]{0,15}$/.test(value.replace(/\s/g, ""));

/** Asks the server, once typing pauses, whether a value is already in use. */
function useIsTaken(
  field: "username" | "email" | "phoneNumber",
  rawValue: string,
  isValid: (value: string) => boolean,
) {
  const value = rawValue.trim();
  const [takenValue, setTakenValue] = useState<string | null>(null);
  const valid = isValid(value);

  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/auth/check-exists?${field}=${encodeURIComponent(value)}`,
          { signal: controller.signal },
        );
        if (response.ok && (await response.json())[field]) {
          setTakenValue(value);
        }
      } catch (error) {
        // Not fatal: the server checks again on submit.
        if (!controller.signal.aborted) {
          console.error(`Error checking ${field}:`, error);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [field, value, valid]);

  return value !== "" && takenValue === value;
}

export default function RegisterPage() {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const usernameTaken = useIsTaken("username", form.username, isUsername);
  const emailTaken = useIsTaken("email", form.email, isEmail);
  const phoneTaken = useIsTaken("phoneNumber", form.phoneNumber, isPhone);

  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard");
    }
  }, [authLoading, user, router]);

  const clearError = (field: FieldName) =>
    setErrors((current) => ({ ...current, [field]: undefined }));

  const bind = (field: keyof FormData) => ({
    id: field,
    required: true,
    value: form[field],
    onChange: (value: string) => {
      setForm((current) => ({ ...current, [field]: value }));
      clearError(field);
    },
  });

  const showErrors = (found: FieldErrors) => {
    setErrors(found);
    document.getElementById(Object.keys(found)[0])?.focus();
  };

  const takenErrors: FieldErrors = {
    ...(usernameTaken && { username: "This username is already taken." }),
    ...(emailTaken && { email: "An account with this email already exists." }),
    ...(phoneTaken && {
      phoneNumber: "An account with this phone number already exists.",
    }),
  };

  // Keys are added in on-screen order, so the first one is the field to focus.
  const validate = (): FieldErrors => {
    const found: FieldErrors = {};
    if (!form.name.trim()) found.name = "Enter your name.";
    if (!isUsername(form.username.trim()))
      found.username =
        "Use 3 to 30 letters, numbers or underscores, without spaces.";
    else if (takenErrors.username) found.username = takenErrors.username;
    if (!isEmail(form.email.trim()))
      found.email = "Enter a valid email address.";
    else if (takenErrors.email) found.email = takenErrors.email;
    if (!isPhone(form.phoneNumber.trim()))
      found.phoneNumber = "Enter a valid phone number, like +91 98765 43210.";
    else if (takenErrors.phoneNumber)
      found.phoneNumber = takenErrors.phoneNumber;
    if (!isStrongPassword(form.password))
      found.password = "Choose a password that meets every rule below.";
    if (form.password !== form.confirmPassword)
      found.confirmPassword = "Passwords do not match.";
    if (!acceptedTerms)
      found.terms = "Accept the terms and privacy policy to continue.";
    return found;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const found = validate();
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          password: form.password,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        router.push(
          `/verify-email?email=${encodeURIComponent(form.email.trim())}`,
        );
        return;
      }

      // Put the server's message next to the field it is about. "username"
      // has to be tested before "name".
      const message: string = data.error || "Registration failed.";
      const lower = message.toLowerCase();
      const field = (
        [
          ["username", "username"],
          ["email", "email"],
          ["phone", "phoneNumber"],
          ["password", "password"],
          ["name", "name"],
        ] as const
      ).find(([word]) => lower.includes(word))?.[1];

      if (field) showErrors({ [field]: message });
      else setFormError(message);
    } catch (error) {
      console.error("Registration error:", error);
      setFormError(
        "Could not create your account. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <PageLoader />;

  const shown: FieldErrors = { ...takenErrors };
  for (const [field, message] of Object.entries(errors)) {
    if (message) shown[field as FieldName] = message;
  }

  return (
    <AuthShell
      wide
      title="Create an account"
      subtitle={
        <>
          Already have one?{" "}
          <Link href="/login" className={authLinkClass}>
            Log in
          </Link>
        </>
      }
      verse={{
        text: "संगच्छध्वं संवदध्वं",
        meaning: "Walk together, speak together.",
        source: "Rigveda 10.191.2",
      }}
    >
      {formError && <FormError>{formError}</FormError>}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
          <Field
            {...bind("name")}
            label="Full name"
            autoComplete="name"
            error={shown.name}
          />
          <Field
            {...bind("username")}
            label="Username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            hint="Letters, numbers and underscores"
            error={shown.username}
          />
          <Field
            {...bind("email")}
            label="Email"
            type="email"
            autoComplete="email"
            hint="We will send a 6-digit code here"
            error={shown.email}
          />
          <Field
            {...bind("phoneNumber")}
            label="Phone number"
            type="tel"
            autoComplete="tel"
            hint="With country code, like +91"
            error={shown.phoneNumber}
          />
          <Field
            {...bind("password")}
            label="Password"
            type="password"
            autoComplete="new-password"
            error={shown.password}
          />
          <Field
            {...bind("confirmPassword")}
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            error={shown.confirmPassword}
          />
        </div>

        <PasswordRules password={form.password} />

        <div>
          <div className="flex items-start gap-3">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                clearError("terms");
              }}
              aria-invalid={!!shown.terms}
              aria-describedby={shown.terms ? "terms-note" : undefined}
              className="mt-0.5 h-5 w-5 shrink-0 accent-orange-700"
            />
            <label htmlFor="terms" className="text-sm leading-6 text-gray-700">
              I agree to the{" "}
              <Link href="/terms" target="_blank" className={authLinkClass}>
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" target="_blank" className={authLinkClass}>
                Privacy Policy
              </Link>
            </label>
          </div>
          {shown.terms && (
            <p id="terms-note" role="alert" className="mt-1.5 text-sm text-red-700">
              {shown.terms}
            </p>
          )}
        </div>

        <SubmitButton loading={loading} loadingLabel="Creating account...">
          Create account
        </SubmitButton>
      </form>
    </AuthShell>
  );
}

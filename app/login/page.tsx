"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import AuthShell, {
  FormError,
  SubmitButton,
  authLinkClass,
} from "@/components/auth/AuthShell";
import Field from "@/components/auth/Field";
import PageLoader from "@/components/PageLoader";

export default function LoginPage() {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const { login, loading: authLoading, user } = useAuth();

  // AuthProvider already resolves the session on mount, so there is no second
  // /api/auth/me call here.
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/");
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await login(emailOrUsername.trim(), password);

      if (result.success) {
        const firstName = result.user?.name?.split(" ")[0] || "User";
        toast.success(`Welcome back, ${firstName}!`);
        router.push("/");
      } else if (result.requiresVerification) {
        toast.error("Please verify your email address first.");
        router.push(
          `/verify-email?email=${encodeURIComponent(result.email || "")}`,
        );
      } else {
        setError(result.error || "Login failed. Please try again.");
      }
    } catch {
      setError("Login failed. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <PageLoader />;

  return (
    <AuthShell
      title="Log in"
      subtitle={
        <>
          New here?{" "}
          <Link href="/register" className={authLinkClass}>
            Create an account
          </Link>
        </>
      }
      verse={{
        text: "तमसो मा ज्योतिर्गमय",
        meaning: "Lead me from darkness to light.",
        source: "Brihadaranyaka Upanishad 1.3.28",
      }}
    >
      {error && <FormError>{error}</FormError>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          id="emailOrUsername"
          label="Email or username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={emailOrUsername}
          onChange={setEmailOrUsername}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={setPassword}
          labelAside={
            <Link href="/forgot-password" className={authLinkClass}>
              Forgot password?
            </Link>
          }
        />
        <SubmitButton loading={loading} loadingLabel="Logging in...">
          Log in
        </SubmitButton>
      </form>
    </AuthShell>
  );
}

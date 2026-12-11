"use client";
import Link from "next/link";
import { useState, useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { BrandMark } from "./brand";
import { SectionTitle } from "./ui/section-title";
import { gymRegistrationUrl } from "@/lib/gym-registration";
import styles from "./visitor-actions.module.css";
export function AuthForm({
  mode = "sign-in",
}: {
  mode?: "sign-in" | "forgot" | "reset";
}) {
  const router = useRouter();
  const passwordId = useId();
  const passwordHint = useId();
  const [pending, setPending] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [visible, setVisible] = useState(false);
  const [retrySeconds, setRetrySeconds] = useState(0);
  useEffect(() => {
    if (retrySeconds <= 0) return;
    const timer = setTimeout(
      () => setRetrySeconds((s) => Math.max(0, s - 1)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [retrySeconds]);
  const title =
    mode === "sign-in"
      ? "Welcome back"
      : mode === "forgot"
        ? "Reset your password"
        : "Choose a new password";
  return (
    <div className="auth-layout">
      <aside className="auth-story">
        <Link className="brand" href="/sign-in">
          <span className="brand-mark">
            <BrandMark />
          </span>
          Mojym
        </Link>
        <p className="auth-story-title">Gym management in one workspace</p>
        <p>Members, payments and daily operations, in one calm workspace.</p>
        {mode === "sign-in" && (
          <nav className={styles.actions} aria-label="New to Mojym">
            <Link href="/about">Explore the gym CRM</Link>
            <a href={gymRegistrationUrl}>Register your gym on WhatsApp</a>
          </nav>
        )}
      </aside>
      <main id="main-content" tabIndex={-1} className="auth-main">
        <form
          aria-busy={pending}
          onSubmit={async (event) => {
            event.preventDefault();
            if (pending || retrySeconds > 0) return;
            setPending(true);
            setError("");
            setMessage("");
            const data = new FormData(event.currentTarget);
            try {
              if (mode === "sign-in") {
                const result = await authClient.signIn.email({
                  email: String(data.get("email")),
                  password: String(data.get("password")),
                  rememberMe: data.has("remember"),
                  fetchOptions: {
                    onError: ({ response }) => {
                      if (response.status === 429) {
                        const seconds =
                          Number(
                            response.headers.get("X-Retry-After") ??
                              response.headers.get("Retry-After"),
                          ) || 60;
                        setRetrySeconds(
                          Math.max(1, Math.min(300, Math.ceil(seconds))),
                        );
                      }
                    },
                  },
                });
                if (result.error)
                  setError(
                    result.error.status === 429
                      ? "Too many attempts. Please wait for the retry countdown."
                      : result.error.status === 403
                        ? "Sign-in was blocked for this app address. Contact your administrator."
                        : "Unable to sign in. Check your email and password.",
                  );
                else {
                  router.replace("/dashboard");
                  router.refresh();
                }
              } else if (mode === "forgot") {
                const result = await fetch("/api/account-recovery", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: String(data.get("email")),
                    gymLoginEmail: String(data.get("gymLoginEmail") ?? ""),
                  }),
                });
                if (!result.ok)
                  setError(
                    result.status === 429
                      ? "Too many recovery requests. Please wait a minute before trying again."
                      : "Password recovery is unavailable. Try again later.",
                  );
                else
                  setMessage(
                    "If an account exists, password reset instructions have been requested. Check your inbox and spam folder.",
                  );
              } else {
                const token = new URLSearchParams(window.location.search).get(
                  "token",
                );
                if (!token) {
                  setError(
                    "This reset link is missing or invalid. Request another link.",
                  );
                } else {
                  const result = await authClient.resetPassword({
                    newPassword: String(data.get("password")),
                    token,
                  });
                  if (result.error)
                    setError(
                      "This reset link is invalid or expired. Request another link.",
                    );
                  else setMessage("Password updated. You can now sign in.");
                }
              }
            } catch {
              setError(
                "Could not reach the server. Your inputs have been kept. Try again.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">
            {mode === "sign-in"
              ? "Use your gym login ID or staff email."
              : mode === "forgot"
                ? "Recovery links go to the real owner email or your staff email."
                : "Choose a password with at least 12 characters."}
          </p>
          <SectionTitle
            title="Account access"
            help="Gym login emails identify a workspace and do not receive mail. Recovery and notifications use the recorded real owner email. Staff accounts use their own email. All account mail is sent by contact@hanovadevs.com."
          />
          {mode !== "reset" ? (
            <label className="field">
              {mode === "forgot" ? "Recovery email" : "Login email"}
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
                maxLength={254}
              />
            </label>
          ) : null}
          {mode === "forgot" ? (
            <label className="field">
              Gym login ID (optional)
              <input
                name="gymLoginEmail"
                type="email"
                maxLength={254}
                autoComplete="username"
              />
              <small>
                If one owner email manages several gyms, include the gym login
                ID. Staff can leave this blank.
              </small>
            </label>
          ) : null}
          {mode !== "forgot" ? (
            <label className="field">
              {mode === "reset" ? "New password" : "Password"}
              <span className="password-field">
                <input
                  id={passwordId}
                  name="password"
                  aria-describedby={mode === "reset" ? passwordHint : undefined}
                  aria-label={mode === "reset" ? "New password" : "Password"}
                  type={visible ? "text" : "password"}
                  autoComplete={
                    mode === "reset" ? "new-password" : "current-password"
                  }
                  required
                  minLength={mode === "reset" ? 12 : 1}
                  maxLength={128}
                />
                <button
                  type="button"
                  aria-pressed={visible}
                  aria-controls={passwordId}
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? "Hide" : "Show"}
                </button>
              </span>
              {mode === "reset" ? (
                <small id={passwordHint}>
                  A password manager can generate and save your new password.
                </small>
              ) : null}
            </label>
          ) : null}
          {mode === "sign-in" ? (
            <div className="auth-options">
              <label>
                <input type="checkbox" name="remember" defaultChecked />{" "}
                Remember me
              </label>
              <Link href="/forgot-password">Forgot password?</Link>
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="form-error">
              {error}
            </p>
          ) : null}
          {message ? (
            <p role="status" className="form-message">
              {message}
            </p>
          ) : null}
          <button
            className="primary"
            disabled={pending || retrySeconds > 0}
            type="submit"
          >
            {pending
              ? "Please wait..."
              : retrySeconds > 0
                ? `Try again in ${retrySeconds}s`
                : mode === "sign-in"
                  ? "Sign in"
                  : mode === "forgot"
                    ? "Request reset instructions"
                    : "Update password"}
          </button>
          <p className="auth-footer">
            {mode === "sign-in" ? (
              "Need access? Contact your gym administrator."
            ) : (
              <Link href="/sign-in">Back to sign in</Link>
            )}
          </p>
        </form>
      </main>
    </div>
  );
}

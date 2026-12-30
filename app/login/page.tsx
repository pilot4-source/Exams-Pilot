"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
  X,
  CheckCircle2,
} from "lucide-react";
import { gsap } from "gsap";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const emailOk = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

type AuthMode = "signin" | "register";
type ForgotStep = "email" | "sent" | "newpass" | "done";

function getSafeNextPath(value: string | null): string {
  return value &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
    ? value
    : "/";
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
      />
    </svg>
  );
}

function ForgotPasswordModal({
  onClose,
  initialStep,
}: {
  onClose: () => void;
  initialStep: ForgotStep;
}) {
  const [step, setStep] = useState<ForgotStep>(initialStep);
  const [fpEmail, setFpEmail] = useState("");
  const [fpNewPass, setFpNewPass] = useState("");
  const [fpConfirmPass, setFpConfirmPass] = useState("");
  const [showFpNewPass, setShowFpNewPass] = useState(false);
  const [showFpConfirmPass, setShowFpConfirmPass] = useState(false);
  const [fpError, setFpError] = useState<string | null>(null);
  const [fpLoading, setFpLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2 }
      );
      gsap.fromTo(
        cardRef.current,
        { y: 18, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.32,
          ease: "power3.out",
        }
      );
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(
      () => setResendCooldown((value) => value - 1),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const handleEmailChange = (value: string) => {
    setFpEmail(value);
  };

  const requestResetLink = async () => {
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", "/login?recovery=1");
    const { error } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(
      fpEmail.trim().toLowerCase(),
      { redirectTo: callbackUrl.toString() },
    );
    if (error) throw error;
  };

  const handleSendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setFpError(null);

    if (!emailOk(fpEmail)) {
      setFpError("Please enter a valid email address.");
      return;
    }

    setFpLoading(true);
    try {
      await requestResetLink();
      setResendCooldown(60);
      setStep("sent");
    } catch (error) {
      setFpError(
        error instanceof Error ? error.message : "Could not request a password reset.",
      );
    } finally {
      setFpLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;

    setFpError(null);
    setFpLoading(true);
    try {
      await requestResetLink();
      setResendCooldown(60);
    } catch (error) {
      setFpError(
        error instanceof Error ? error.message : "Could not resend the reset link.",
      );
    } finally {
      setFpLoading(false);
    }
  };

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setFpError(null);

    if (fpNewPass.length < 6) {
      setFpError("Password must be at least 6 characters.");
      return;
    }

    if (fpNewPass !== fpConfirmPass) {
      setFpError("Passwords do not match.");
      return;
    }

    setFpLoading(true);
    try {
      const { error } = await createSupabaseBrowserClient().auth.updateUser({
        password: fpNewPass,
      });
      if (error) throw error;
      setStep("done");
    } catch (error) {
      setFpError(
        error instanceof Error ? error.message : "Could not update the password.",
      );
    } finally {
      setFpLoading(false);
    }
  };

  const modalTitle =
    step === "email"
      ? "Reset your password"
      : step === "sent"
        ? "Check your email"
        : step === "newpass"
          ? "Create new password"
          : "Password updated";

  const modalText =
    step === "email"
      ? "Enter your account email to receive a password reset link."
      : step === "sent"
        ? `If an account exists for ${fpEmail}, a reset link has been sent.`
        : step === "newpass"
          ? "Choose a secure password for your account."
          : "You can now sign in using your new password.";

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === overlayRef.current) onClose();
      }}
    >
      <div
        ref={cardRef}
        className="relative w-full max-w-md overflow-hidden rounded-[26px] border border-white/70 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.35)]"
      >
        <div className="h-1.5 bg-[#65be08]" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close password reset"
          className="absolute right-4 top-5 grid h-9 w-9 place-items-center rounded-full text-slate-700 cursor-pointer transition hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-6 sm:p-8">
          <div className="mb-6 pr-10">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13]">
              {step === "email" && <Mail className="h-5 w-5" />}
              {step === "sent" && <Mail className="h-5 w-5" />}
              {step === "newpass" && <Lock className="h-5 w-5" />}
              {step === "done" && <CheckCircle2 className="h-5 w-5" />}
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-slate-950">
              {modalTitle}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{modalText}</p>
          </div>

          {step === "email" && (
            <form onSubmit={handleSendCode} className="space-y-4">
              <LightInput
                label="Email address"
                type="email"
                value={fpEmail}
                onChange={handleEmailChange}
                placeholder="you@example.com"
                icon={Mail}
                autoFocus
              />

              {fpError && <ErrorMessage message={fpError} />}

              <PrimaryButton
                label="Send reset link"
                loadingLabel="Sending link..."
                loading={fpLoading}
                disabled={!fpEmail || fpLoading}
              />
            </form>
          )}

          {step === "sent" && (
            <div className="space-y-4">
              {fpError && <ErrorMessage message={fpError} />}
              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0 || fpLoading}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resendCooldown > 0
                  ? `Resend link in ${resendCooldown}s`
                  : "Resend reset link"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-[#229d13]"
              >
                Return to sign in
              </button>
            </div>
          )}

          {step === "newpass" && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <LightPasswordInput
                label="New password"
                value={fpNewPass}
                onChange={setFpNewPass}
                placeholder="Minimum 6 characters"
                show={showFpNewPass}
                onToggle={() => setShowFpNewPass((value) => !value)}
                autoFocus
              />

              <LightPasswordInput
                label="Confirm password"
                value={fpConfirmPass}
                onChange={setFpConfirmPass}
                placeholder="Repeat your password"
                show={showFpConfirmPass}
                onToggle={() => setShowFpConfirmPass((value) => !value)}
              />

              {fpError && <ErrorMessage message={fpError} />}

              <PrimaryButton
                label="Update password"
                loadingLabel="Updating password..."
                loading={fpLoading}
                disabled={!fpNewPass || !fpConfirmPass || fpLoading}
              />
            </form>
          )}

          {step === "done" && (
            <div>
              <div className="mb-5 flex items-center gap-3 rounded-2xl border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-3 text-sm font-medium text-slate-700">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#229d13]" />
                Password updated. You can now sign in with your new password.
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-[#229d13]"
              >
                Return to sign in
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const pageRef = useRef<HTMLElement>(null);
  const formAreaRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<AuthMode>("signin");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginErr, setLoginErr] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [existingAccountError, setExistingAccountError] = useState(false);

  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showRegPass, setShowRegPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [regErr, setRegErr] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);

  const [showForgot, setShowForgot] = useState(false);
  const [forgotInitialStep, setForgotInitialStep] = useState<ForgotStep>("email");

  const loginDisabled = useMemo(
    () => !loginEmail || !loginPass || loggingIn,
    [loginEmail, loginPass, loggingIn]
  );

  const regDisabled = useMemo(
    () => !name || !regEmail || !regPass || !confirmPass || registering,
    [name, regEmail, regPass, confirmPass, registering]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("recovery") === "1") {
      setForgotInitialStep("newpass");
      setShowForgot(true);
    }
    if (params.get("auth_error") === "callback") {
      setLoginErr("The authentication link could not be verified. Request a new link and try again.");
    }
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".auth-shell",
        { y: 22, opacity: 0, scale: 0.99 },
        { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" }
      );
      gsap.fromTo(
        ".auth-copy-item",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.07,
          delay: 0.18,
          ease: "power3.out",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    setLoginErr(null);
    setRegErr(null);

    if (!formAreaRef.current) return;

    gsap.fromTo(
      formAreaRef.current,
      { y: 8, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.28, ease: "power2.out" }
    );
  }, [mode]);

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginErr(null);
    setExistingAccountError(false);

    if (!rememberMe) {
      setLoginErr("Please select Ã¢â‚¬ËœRemember this deviceÃ¢â‚¬â„¢ to continue.");
      return;
    }
    if (!emailOk(loginEmail)) {
      setLoginErr("Please enter a valid email address.");
      return;
    }

    setLoggingIn(true);
    try {
      const { data, error } = await createSupabaseBrowserClient().auth.signInWithPassword({
        email: loginEmail.trim().toLowerCase(),
        password: loginPass,
      });

      if (error || !data.user) {
        setLoginErr("Email or password is incorrect.");
        return;
      }

      // Existing user login notification (non-blocking)
      if (data.session?.access_token) {
        fetch("/api/notify", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ event: "login" }),
        }).catch((err) => console.error("Login notification failed.", err));
      }

      const nextParam = new URLSearchParams(window.location.search).get("next");
      router.push(getSafeNextPath(nextParam));
      router.refresh();
    } catch (error) {
      console.error("Supabase sign-in failed.", error);
      setLoginErr("Sign in is temporarily unavailable. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };


const handleRegister = async (
  event: React.FormEvent
) => {
  event.preventDefault();

  setRegErr(null);
  setExistingAccountError(false);

  // Check required fields
  if (
    !name.trim() ||
    !regEmail.trim() ||
    !regPass ||
    !confirmPass
  ) {
    setRegErr(
      "Please complete all required fields."
    );

    return;
  }

  // Validate email
  if (!emailOk(regEmail)) {
    setRegErr(
      "Please enter a valid email address."
    );

    return;
  }

  // Validate password
  if (regPass.length < 6) {
    setRegErr(
      "Password must be at least 6 characters."
    );

    return;
  }

  // Confirm password
  if (regPass !== confirmPass) {
    setRegErr(
      "Passwords do not match."
    );

    return;
  }

  try {
    setRegistering(true);
    const { data, error } = await createSupabaseBrowserClient().auth.signUp({
      email: regEmail.trim().toLowerCase(),
      password: regPass,
      options: {
        data: { full_name: name.trim() },
      },
    });

    const alreadyRegistered =
      error?.code === "user_already_exists" ||
      error?.message.toLowerCase().includes("already registered") ||
      data.user?.identities?.length === 0;

    if (alreadyRegistered) {
      setLoginEmail(regEmail.trim().toLowerCase());
      setExistingAccountError(true);
      setMode("signin");
      return;
    }

    if (error) {
      setRegErr(
        error.message.toLowerCase().includes("signups not allowed")
          ? "New account creation is disabled for this Supabase project. Contact support for access."
          : error.message,
      );
      return;
    }

    if (!data.session) {
      console.error('"Confirm email" must be OFF in Supabase for signup to return a session.');
      setRegErr("Sign up is not completed. Please contact support.");
      return;
    }

    // Naye signup ki email notification (non-blocking)
    fetch("/api/notify", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ event: "signup" }),
    }).catch((err) => console.error("Signup notification failed.", err));

    setName("");
    setRegEmail("");
    setRegPass("");
    setConfirmPass("");
    router.push(getSafeNextPath(new URLSearchParams(window.location.search).get("next")));
    router.refresh();

  } catch (error) {
    console.error("Supabase registration failed.", error);
    setRegErr("Registration is temporarily unavailable. Please try again.");

  } finally {
    setRegistering(false);
  }
};



  return (
    <>
      {showForgot && (
        <ForgotPasswordModal
          initialStep={forgotInitialStep}
          onClose={() => {
            setShowForgot(false);
            setForgotInitialStep("email");
          }}
        />
      )}

      <main
        ref={pageRef}
        className="relative min-h-screen overflow-hidden bg-[#f5f7f4] px-4 py-8 sm:px-6 sm:py-12 lg:flex lg:items-center lg:py-16"
      >
  

        <section className="auth-shell relative mx-auto grid w-full max-w-[1100px] overflow-hidden rounded-[30px]  bg-white shadow-[0_30px_90px_rgba(15,23,42,0.12)] lg:grid-cols-[0.82fr_1.18fr]">
          <aside className="relative hidden min-h-[650px] overflow-hidden bg-[linear-gradient(135deg,#e4f2dc_0%,#eef6e9_48%,#dcefd4_100%)] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#65be08]/20 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#229d13]/15 blur-3xl" />

            <div className="relative z-10">
              <div className="auth-copy-item inline-flex items-center gap-3">
                <div>
                  <Link prefetch={true} href="/" className="flex shrink-0 items-center">
            <img
              src="/ExamsPilot_logo_transparent_clean_cropped.png"
              alt="ExamsPilot"
              className="h-auto w-[132px] sm:w-[148px] lg:w-[162px]"
            />
          </Link>
                </div>
              </div>

              <div className="mt-20 max-w-md">
                <span className="auth-copy-item inline-flex rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5fae2e]">
                  Your study space
                </span>

                <h1 className="auth-copy-item mt-6 text-[44px] font-semibold leading-[1.08] tracking-[-0.045em] text-black/80 ">
                  Everything you need to move closer to your next certification.
                </h1>

                <p className="auth-copy-item mt-5 max-w-sm text-[15px] leading-7 text-slate-700">
                  Access your purchased exam resources and continue preparing from where you stopped.
                </p>
              </div>
            </div>

            <div className="relative z-10 space-y-3">
              <CompactBenefit text="Secure account access" />
              <CompactBenefit text="Instant access to your resources" />
              <CompactBenefit text="Simple and distraction-free" />
            </div>
          </aside>

          <div className="flex min-h-[650px] items-center p-5 sm:p-8 lg:p-10 xl:p-14">
            <div className="mx-auto w-full max-w-[470px]">
              <div className="mb-8 flex items-center gap-3 lg:hidden">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#65be08] text-xs font-black text-white">
                  EP
                </div>
                <div>
                  <p className="font-bold text-slate-950">ExamsPilot</p>
                </div>
              </div>

              <div className="mb-7">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#229d13]">
                  Account access
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[38px]">
                  {mode === "signin" ? "Welcome back" : "Create your account"}
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {mode === "signin"
                    ? "Sign in to continue to your exam resources."
                    : "Enter your details to get started with ExamsPilot."}
                </p>
              </div>

              <div className="mb-7 grid grid-cols-2 rounded-2xl bg-slate-100 p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setExistingAccountError(false);
                    setMode("signin");
                  }}
                  className={`h-11 cursor-pointer rounded-xl text-sm font-semibold transition-all ${
                    mode === "signin"
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Sign in
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExistingAccountError(false);
                    setMode("register");
                  }}
                  className={`h-11 cursor-pointer rounded-xl text-sm font-semibold transition-all ${
                    mode === "register"
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Create account
                </button>
              </div>

              <div ref={formAreaRef}>
                {mode === "signin" ? (
                  <form onSubmit={handleSignIn} noValidate className="space-y-4">
                    <LightInput
                      label="Email address"
                      type="email"
                      value={loginEmail}
                      onChange={(value) => {
                        setLoginEmail(value);
                        setExistingAccountError(false);
                      }}
                      placeholder="you@example.com"
                      icon={Mail}
                      autoComplete="email"
                    />

                    <LightPasswordInput
                      label="Password"
                      value={loginPass}
                      onChange={setLoginPass}
                      placeholder="Enter your password"
                      show={showLoginPass}
                      onToggle={() => setShowLoginPass((value) => !value)}
                      autoComplete="current-password"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 py-1">
                      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(event) => setRememberMe(event.target.checked)}
                          className="h-4 w-4 rounded  border-slate-300 accent-[#65be08]"
                        />
                        Remember this device
                      </label>

                      <button
                        type="button"
                        onClick={() => setShowForgot(true)}
                        className="text-sm font-semibold cursor-pointer text-[#229d13] transition hover:text-[#65be08]"
                      >
                        Forgot password?
                      </button>
                    </div>

                    {existingAccountError ? (
                      <ErrorMessage message="This email is already registered. Please sign in." />
                    ) : (
                      loginErr && <ErrorMessage message={loginErr} />
                    )}

                    <PrimaryButton
                      label="Sign in"
                      loadingLabel="Signing in..."
                      loading={loggingIn}
                      disabled={loginDisabled}
                    />
                  </form>
                ) : (
                  <form onSubmit={handleRegister} noValidate className="space-y-4">
                    <LightInput
                      label="Full name"
                      type="text"
                      value={name}
                      onChange={setName}
                      placeholder="Enter your full name"
                      icon={User}
                      autoComplete="name"
                    />

                    <LightInput
                      label="Email address"
                      type="email"
                      value={regEmail}
                      onChange={setRegEmail}
                      placeholder="you@example.com"
                      icon={Mail}
                      autoComplete="email"
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <LightPasswordInput
                        label="Password"
                        value={regPass}
                        onChange={setRegPass}
                        placeholder="Min. 6 characters"
                        show={showRegPass}
                        onToggle={() => setShowRegPass((value) => !value)}
                        autoComplete="new-password"
                      />

                      <LightPasswordInput
                        label="Confirm password"
                        value={confirmPass}
                        onChange={setConfirmPass}
                        placeholder="Repeat password"
                        show={showConfirmPass}
                        onToggle={() => setShowConfirmPass((value) => !value)}
                        autoComplete="new-password"
                      />
                    </div>

                    {regErr && <ErrorMessage message={regErr} />}

                    <PrimaryButton
                      label="Create account"
                      loadingLabel="Creating account..."
                      loading={registering}
                      disabled={regDisabled}
                    />
                  </form>
                )}
              </div>

              <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-700">
                <ShieldCheck className="h-4 w-4 text-[#229d13]" />
                Secure access to your ExamsPilot account
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

function CompactBenefit({ text }: { text: string }) {
  return (
    <div className="auth-copy-item flex items-center gap-3 text-sm text-slate-700">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#65be08]/70 text-[#9de85c]">
        <Check className="h-3.5 w-3.5 text-black/80" />
      </span>
      {text}
    </div>
  );
}

function LightInput({
  label,
  type,
  value,
  onChange,
  placeholder,
  icon: Icon,
  autoFocus,
  autoComplete,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon: React.ElementType;
  autoFocus?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-700" />
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete={autoComplete}
          className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm font-medium text-slate-950 outline-none transition placeholder:text-slate-700 focus:border-[#65be08] focus:bg-white focus:ring-4 focus:ring-[#65be08]/10"
        />
      </div>
    </div>
  );
}

function LightPasswordInput({
  label,
  value,
  onChange,
  placeholder,
  show,
  onToggle,
  autoFocus,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  show: boolean;
  onToggle: () => void;
  autoFocus?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
        {label}
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-700" />
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete={autoComplete}
          className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-11 text-sm font-medium text-slate-950 outline-none transition placeholder:text-slate-700 focus:border-[#65be08] focus:bg-white focus:ring-4 focus:ring-[#65be08]/10"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute cursor-pointer right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-700 transition hover:bg-slate-100 hover:text-slate-700"
        >
          {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
        </button>
      </div>
    </div>
  );
}

function PrimaryButton({
  label,
  loadingLabel,
  loading,
  disabled,
}: {
  label: string;
  loadingLabel: string;
  loading: boolean;
  disabled: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="group inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(15,23,42,0.16)] transition hover:bg-[#229d13] hover:shadow-[0_12px_28px_rgba(34,157,19,0.2)] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? (
        <>
          <Spinner />
          {loadingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </>
      )}
    </button>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium leading-5 text-red-600">
      {message}
    </p>
  );
}

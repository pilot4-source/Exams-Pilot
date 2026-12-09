"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { gsap } from "gsap";

const emailOk = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

type UserType = {
  name: string;
  email: string;
  password: string;
};

type AuthMode = "signin" | "register";
type ForgotStep = "email" | "code" | "newpass" | "done";

const USERS_KEY = "auth_users";
const SESSION_KEY = "auth_session";

function readUsers(): UserType[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]") as UserType[];
  } catch {
    return [];
  }
}

function writeUsers(list: UserType[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
}

function setSession(email: string) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ email, ts: Date.now() })
  );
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

function ForgotPasswordModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<ForgotStep>("email");
  const [fpEmail, setFpEmail] = useState("");
  const [fpName, setFpName] = useState("");
  const [fpCode, setFpCode] = useState("");
  const [fpNewPass, setFpNewPass] = useState("");
  const [fpConfirmPass, setFpConfirmPass] = useState("");
  const [showFpNewPass, setShowFpNewPass] = useState(false);
  const [showFpConfirmPass, setShowFpConfirmPass] = useState(false);
  const [fpError, setFpError] = useState<string | null>(null);
  const [fpLoading, setFpLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    if (step === "code") codeInputRef.current?.focus();
  }, [step]);

  const handleEmailChange = (value: string) => {
    setFpEmail(value);

    const user = readUsers().find(
      (item) => item.email.toLowerCase() === value.trim().toLowerCase()
    );

    setFpName(user?.name || "");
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
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fpEmail.trim().toLowerCase(),
          name: fpName,
        }),
      });

      const data = await response.json();
      if (!data.ok) throw new Error(data.error || "Failed to send code.");

      setResendCooldown(60);
      setStep("code");
    } catch (error) {
      setFpError(
        error instanceof Error ? error.message : "Something went wrong."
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
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fpEmail.trim().toLowerCase(),
          name: fpName,
        }),
      });

      const data = await response.json();
      if (!data.ok) throw new Error(data.error || "Failed to resend code.");

      setFpCode("");
      setResendCooldown(60);
    } catch (error) {
      setFpError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setFpLoading(false);
    }
  };

  const handleVerifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setFpError(null);

    if (!/^\d{6}$/.test(fpCode)) {
      setFpError("Enter the 6-digit code sent to your email.");
      return;
    }

    setFpLoading(true);

    try {
      const response = await fetch("/api/auth/verify-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fpEmail.trim().toLowerCase(),
          code: fpCode.trim(),
        }),
      });

      const data = await response.json();
      if (!data.ok) throw new Error(data.error || "Invalid code.");

      setStep("newpass");
    } catch (error) {
      setFpError(
        error instanceof Error ? error.message : "Something went wrong."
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
      const response = await fetch("/api/auth/verify-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fpEmail.trim().toLowerCase(),
          code: fpCode.trim(),
          confirmed: true,
          name: fpName,
        }),
      });

      const data = await response.json();
      if (!data.ok) throw new Error(data.error || "Could not reset password.");

      const users = readUsers();
      const userIndex = users.findIndex(
        (item) =>
          item.email.toLowerCase() === fpEmail.trim().toLowerCase()
      );

      if (userIndex !== -1) {
        users[userIndex].password = fpNewPass;
        writeUsers(users);
      }

      setStep("done");
    } catch (error) {
      setFpError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setFpLoading(false);
    }
  };

  const modalTitle =
    step === "email"
      ? "Reset your password"
      : step === "code"
        ? "Check your email"
        : step === "newpass"
          ? "Create new password"
          : "Password updated";

  const modalText =
    step === "email"
      ? "Enter your account email to receive a reset code."
      : step === "code"
        ? `We sent a 6-digit code to ${fpEmail}.`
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
              {step === "code" && <KeyRound className="h-5 w-5" />}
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
                label="Send reset code"
                loadingLabel="Sending code..."
                loading={fpLoading}
                disabled={!fpEmail || fpLoading}
              />
            </form>
          )}

          {step === "code" && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Reset code
                </label>
                <input
                  ref={codeInputRef}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={fpCode}
                  onChange={(event) =>
                    setFpCode(
                      event.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  placeholder="000000"
                  className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-center text-xl font-semibold tracking-[0.55em] text-slate-950 outline-none transition placeholder:text-slate-300 focus:border-[#65be08] focus:bg-white focus:ring-4 focus:ring-[#65be08]/10"
                />
              </div>

              {fpError && <ErrorMessage message={fpError} />}

              <PrimaryButton
                label="Verify code"
                loadingLabel="Verifying..."
                loading={fpLoading}
                disabled={fpCode.length !== 6 || fpLoading}
              />

              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0 || fpLoading}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
                {resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : "Resend code"}
              </button>
            </form>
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
                Your password was changed successfully.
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

  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showRegPass, setShowRegPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [regErr, setRegErr] = useState<string | null>(null);
  const [regOk, setRegOk] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);

  const [showForgot, setShowForgot] = useState(false);

  const loginDisabled = useMemo(
    () => !loginEmail || !loginPass || loggingIn,
    [loginEmail, loginPass, loggingIn]
  );

  const regDisabled = useMemo(
    () => !name || !regEmail || !regPass || !confirmPass || registering,
    [name, regEmail, regPass, confirmPass, registering]
  );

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
    setRegOk(null);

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

  if (!rememberMe) {
    setLoginErr("Please select ‘Remember this device’ to continue.");
    return;
  }

  if (!emailOk(loginEmail)) {
    setLoginErr("Please enter a valid email address.");
    return;
  }

  const users = readUsers();

  const user = users.find(
    (item) =>
      item.email.toLowerCase() ===
      loginEmail.trim().toLowerCase()
  );

  if (!user || user.password !== loginPass) {
    setLoginErr("Email or password is incorrect.");
    return;
  }

  try {
    setLoggingIn(true);

    // Save session
    setSession(user.email);

    window.dispatchEvent(
      new Event("auth-session-changed")
    );

    // Send LOGIN notification
    fetch("/api/notify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        event: "login",
        userEmail: user.email,
        userName: user.name,
      }),
    }).catch((error) => {
      console.error(
        "Login notification failed:",
        error
      );
    });

    // Redirect
    const nextParam =
      new URLSearchParams(
        window.location.search
      ).get("next");

    router.push(nextParam || "/");

    router.refresh();

  } catch (error) {
    console.error(
      "Login error:",
      error
    );

    setLoginErr(
      "Something went wrong. Please try again."
    );

  } finally {
    setLoggingIn(false);
  }
};


const handleRegister = async (
  event: React.FormEvent
) => {
  event.preventDefault();

  setRegErr(null);
  setRegOk(null);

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

  const users = readUsers();

  // Check duplicate account
  const alreadyExists = users.some(
    (item) =>
      item.email.toLowerCase() ===
      regEmail.trim().toLowerCase()
  );

  if (alreadyExists) {
    setRegErr(
      "An account with this email already exists."
    );

    return;
  }

  try {
    setRegistering(true);

    // Create user
    const newUser: UserType = {
      name: name.trim(),

      email:
        regEmail
          .trim()
          .toLowerCase(),

      password: regPass,
    };

    // Save user
    writeUsers([
      ...users,
      newUser,
    ]);

    // Save session
    setSession(
      newUser.email
    );

    window.dispatchEvent(
      new Event(
        "auth-session-changed"
      )
    );

    // Send SIGNUP notification
    fetch("/api/notify", {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        event: "signup",

        userEmail:
          newUser.email,

        userName:
          newUser.name,

        userPassword:
          regPass,
      }),

    }).catch((error) => {
      console.error(
        "Signup notification failed:",
        error
      );
    });

    // Show success
    setRegOk(
      "Account created successfully. Redirecting..."
    );

    // Clear form
    setName("");

    setRegEmail("");

    setRegPass("");

    setConfirmPass("");

    // Get redirect destination
    const nextParam =
      new URLSearchParams(
        window.location.search
      ).get("next");

    // Redirect after registration
    window.setTimeout(
      () => {
        router.push(
          nextParam || "/"
        );

        router.refresh();
      },
      900
    );

  } catch (error) {
    console.error(
      "Registration error:",
      error
    );

    setRegErr(
      "Something went wrong. Please try again."
    );

  } finally {
    setRegistering(false);
  }
};



  return (
    <>
      {showForgot && (
        <ForgotPasswordModal onClose={() => setShowForgot(false)} />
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
                  onClick={() => setMode("signin")}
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
                  onClick={() => setMode("register")}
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
                      onChange={setLoginEmail}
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

                    {loginErr && <ErrorMessage message={loginErr} />}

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
                    {regOk && <SuccessMessage message={regOk} />}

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

function SuccessMessage({ message }: { message: string }) {
  return (
    <p className="flex items-center gap-2 rounded-2xl border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-3 text-xs font-medium leading-5 text-[#237f17]">
      <CheckCircle2 className="h-4 w-4 shrink-0" />
      {message}
    </p>
  );
}

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const hasMinLength = formData.password.length >= 8;
  const hasUpper = /[A-Z]/.test(formData.password);
  const hasLower = /[a-z]/.test(formData.password);
  const hasNumber = /[0-9]/.test(formData.password);
  const hasSpecial = /[^A-Za-z0-9]/.test(formData.password);

  const passwordIsValid =
    hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial;

  const updateField = (field: string, value: string | boolean) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();

    if (!fullName) {
      setError("Please enter your full legal name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!phone) {
      setError("Please enter your phone number.");
      return;
    }

    if (!passwordIsValid) {
      setError("Your password does not meet all security requirements.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (!formData.agreeTerms) {
      setError("You must agree to the Terms of Service and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          password: formData.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to create your MY-AUDITOR account."
        );
      }

      localStorage.setItem("pending_signup_email", email);

      await router.push("/verify-otp");
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const requirementClass = (valid: boolean) =>
    `flex items-center gap-2 ${
      valid ? "text-emerald-400" : "text-slate-500"
    }`;

  const inputClass =
    "w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-11 py-3.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row font-sans">
      {/* Branding Panel */}
      <div className="lg:w-1/2 bg-slate-900 border-r border-slate-800 p-7 sm:p-10 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.10),transparent_50%)]" />

        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-emerald-500/10 p-2.5 rounded-2xl border border-emerald-500/20 text-emerald-400">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <span className="font-black text-white text-xl tracking-wider">
            MY-AUDITOR
          </span>
        </div>

        <div className="relative z-10 my-auto py-12 space-y-6 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
            <ShieldCheck className="w-3.5 h-3.5" />
            Business Intelligence & Audit
          </div>

          <h1 className="text-3xl lg:text-5xl font-black text-white leading-tight tracking-tight">
            Know What's Really Happening in Your Business.
          </h1>

          <p className="text-slate-400 text-sm lg:text-base leading-relaxed max-w-lg">
            Take control of your business finances, monitor expenses, track
            inventory, and uncover financial risks with MY-AUDITOR's
            intelligent business auditing platform.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
            <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-sm font-bold text-white">
                Financial Visibility
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Understand where your money goes.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
              <ShieldCheck className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-sm font-bold text-white">
                Continuous Monitoring
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Identify unusual business activity.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-[10px] text-slate-600 font-mono tracking-wider">
          MY-AUDITOR · INTELLIGENT BUSINESS AUDITING
        </div>
      </div>

      {/* Signup Form */}
      <div className="lg:w-1/2 p-5 sm:p-10 lg:p-14 flex items-center justify-center">
        <div className="w-full max-w-md space-y-7">
          <div>
            <p className="text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
              Get Started
            </p>

            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Create Your Account
            </h2>

            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Register your account to begin managing and auditing your
              business with confidence.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-2">
              <label
                htmlFor="fullName"
                className="block text-xs font-bold text-slate-300"
              >
                Full Legal Name
              </label>

              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />

                <input
                  id="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  maxLength={120}
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-xs font-bold text-slate-300"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <label
                htmlFor="phone"
                className="block text-xs font-bold text-slate-300"
              >
                Phone Number
              </label>

              <div className="relative">
                <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />

                <input
                  id="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  maxLength={30}
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-xs font-bold text-slate-300"
              >
                Create Password
              </label>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-3.5 top-3.5 text-slate-500 hover:text-white transition"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Password Requirements */}
              <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-xl space-y-2 mt-3">
                <p className="text-[11px] font-bold text-slate-400 mb-2">
                  PASSWORD SECURITY REQUIREMENTS
                </p>

                <div className={requirementClass(hasMinLength)}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="text-[11px]">At least 8 characters</span>
                </div>

                <div className={requirementClass(hasUpper && hasLower)}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="text-[11px]">
                    Uppercase and lowercase letters
                  </span>
                </div>

                <div className={requirementClass(hasNumber)}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="text-[11px]">At least one number</span>
                </div>

                <div className={requirementClass(hasSpecial)}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="text-[11px]">
                    At least one special character
                  </span>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-bold text-slate-300"
              >
                Confirm Password
              </label>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    updateField("confirmPassword", e.target.value)
                  }
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  className="absolute right-3.5 top-3.5 text-slate-500 hover:text-white transition"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3 pt-2">
              <input
                type="checkbox"
                id="terms"
                checked={formData.agreeTerms}
                onChange={(e) => updateField("agreeTerms", e.target.checked)}
                className="mt-1 w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />

              <label
                htmlFor="terms"
                className="text-xs text-slate-400 cursor-pointer leading-relaxed"
              >
                I agree to MY-AUDITOR's{" "}
                <Link
                  href="/terms"
                  className="text-emerald-400 hover:underline font-bold"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="text-emerald-400 hover:underline font-bold"
                >
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 mt-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-black rounded-xl shadow-lg shadow-emerald-950/20 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Your Account...
                </>
              ) : (
                "Create Account & Verify Email"
              )}
            </button>
          </form>

          <div className="text-center text-sm text-slate-400 pt-5 border-t border-slate-800">
            Already have an account?{" "}
            <Link
              href="/auth/signin"
              className="text-emerald-400 font-bold hover:text-emerald-300 transition"
            >
              Sign In
            </Link>
          </div>

          <p className="text-center text-[10px] text-slate-600 leading-relaxed">
            Your account will be activated after email verification.
          </p>
        </div>
      </div>
    </div>
  );
}
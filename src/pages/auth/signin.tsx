import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (data.verificationRequired) {
          localStorage.setItem(
            'pending_signup_email',
            data.email || email.trim().toLowerCase()
          );

          router.push('/verify-otp');
          return;
        }

        throw new Error(
          data.message ||
          'Sign-in failed. Please check your credentials.'
        );
      }

      // Confirm the server-side session.
      const sessionResponse = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'same-origin',
      });

      if (!sessionResponse.ok) {
        throw new Error(
          'Your session could not be confirmed. Please try again.'
        );
      }

      const sessionData = await sessionResponse.json();

      if (
        !sessionData.success ||
        !sessionData.authenticated ||
        !sessionData.user
      ) {
        throw new Error(
          'Unable to confirm your account session.'
        );
      }

      const businesses = Array.isArray(sessionData.businesses)
        ? sessionData.businesses
        : [];

      // No registered business: start onboarding.
      if (businesses.length === 0) {
        localStorage.removeItem('current_business_id');
        localStorage.removeItem('current_business_name');
        localStorage.removeItem('current_branch_id');
        localStorage.removeItem('current_branch_name');
        localStorage.removeItem('current_industry');
        localStorage.removeItem('onboarding_completed');

        router.replace('/onboarding');
        return;
      }

      // An account can belong to multiple businesses.
      // Use the first business as the initial default.
      const firstBusiness = businesses[0];

      localStorage.setItem(
        'current_business_id',
        firstBusiness.businessId
      );

      localStorage.setItem(
        'current_business_name',
        firstBusiness.businessName
      );

      localStorage.setItem(
        'current_industry',
        firstBusiness.industry || 'Retail'
      );

      localStorage.setItem('onboarding_completed', 'true');

      const firstBranch = Array.isArray(firstBusiness.branches)
        ? firstBusiness.branches[0]
        : null;

      if (firstBranch) {
        localStorage.setItem(
          'current_branch_id',
          firstBranch.branchId
        );

        localStorage.setItem(
          'current_branch_name',
          firstBranch.branchName
        );
      } else {
        localStorage.removeItem('current_branch_id');
        localStorage.removeItem('current_branch_name');
      }

      router.replace('/dashboard');

    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#F9FAFB] grid grid-cols-1 lg:grid-cols-12 font-sans antialiased">

      {/* LEFT COLUMN */}
      <div className="hidden lg:flex lg:col-span-7 relative overflow-hidden bg-[#0E1522] border-r border-[#1F293B] flex-col justify-between p-12">

        <div className="absolute inset-0">
          <img
            src="/images/ceo-office-desk-v1.jpg"
            alt="African executive working at office desk"
            className="w-full h-full object-cover object-center opacity-40"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E17] via-[#0A0E17]/60 to-transparent" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>

          <span className="font-bold text-white text-base tracking-wider uppercase font-mono">
            MY-AUDITOR
          </span>
        </div>

        <div className="relative z-10 space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>Continuous Audit &amp; Enterprise Security</span>
          </div>

          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Uncompromised visibility across all your branch ledgers.
          </h2>

          <p className="text-slate-300 text-sm leading-relaxed">
            Verify daily cash drops, POS settlements, inventory WAC valuation,
            and double-entry accounting in real time.
          </p>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 py-12">

        <div className="max-w-md w-full mx-auto space-y-8 bg-[#111827] border border-[#1F293B] p-8 rounded-3xl shadow-2xl">

          <div className="space-y-2 text-center lg:text-left">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center mx-auto lg:mx-0 mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>

            <h1 className="text-2xl font-bold text-white tracking-tight">
              Welcome Back
            </h1>

            <p className="text-xs text-slate-400">
              Sign in securely to access your MY-AUDITOR financial command centre.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Business Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />

                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@enterprise.com"
                  className="w-full bg-[#0A0E17] border border-[#1F293B] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-500 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Password
                </label>

                <Link
                  href="/auth/forgot-password"
                  className="text-[11px] text-teal-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#0A0E17] border border-[#1F293B] rounded-xl pl-10 pr-12 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-500 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-500 hover:text-teal-400"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-teal-900/30 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In Securely
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>

          <div className="text-center text-xs text-slate-400 pt-4 border-t border-[#1F293B]">
            Don't have an account yet?{' '}
            <Link
              href="/auth/signup"
              className="text-teal-400 font-semibold hover:underline"
            >
              Create Account
            </Link>
          </div>

          <p className="text-center text-[10px] text-slate-500">
            Protected account access · MY-AUDITOR
          </p>

        </div>
      </div>
    </div>
  );
}
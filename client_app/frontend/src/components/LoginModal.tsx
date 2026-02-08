'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// ── API base URL ────────────────────────────────────────────
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// ── Password strength helper ────────────────────────────────
interface PasswordStrength {
  score: number; // 0-5
  label: string;
  color: string;
  checks: {
    minLength: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

function getPasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 10,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;

  if (score <= 2) return { score, label: 'Weak', color: '#EF4444', checks };
  if (score === 3) return { score, label: 'Fair', color: '#F97316', checks };
  if (score === 4) return { score, label: 'Good', color: '#EAB308', checks };
  return { score, label: 'Strong', color: '#22C55E', checks };
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const router = useRouter();
  const [isSignIn, setIsSignIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sign in form state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Sign up form state
  const [signUpFirstName, setSignUpFirstName] = useState('');
  const [signUpLastName, setSignUpLastName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');

  // Password strength (only for sign-up)
  const passwordStrength = useMemo(
    () => getPasswordStrength(signUpPassword),
    [signUpPassword],
  );

  if (!isOpen) return null;

  // Clear messages when switching tabs
  const switchTab = (toSignIn: boolean) => {
    setIsSignIn(toSignIn);
    setError(null);
    setSuccessMessage(null);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // ── Sign In ─────────────────────────────────────────────
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: signInEmail,
          password: signInPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg =
          Array.isArray(data.message) ? data.message[0] : data.message;
        throw new Error(msg || 'Sign in failed');
      }

      // Store tokens
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));

      setSuccessMessage(`Welcome back, ${data.user.firstName}!`);

      // Redirect to dashboard after brief delay
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Sign Up ─────────────────────────────────────────────
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Client-side password strength check
    if (passwordStrength.score < 5) {
      setError('Password does not meet all requirements');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: signUpFirstName,
          lastName: signUpLastName,
          email: signUpEmail,
          password: signUpPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg =
          Array.isArray(data.message) ? data.message[0] : data.message;
        throw new Error(msg || 'Sign up failed');
      }

      // Store tokens
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));

      setSuccessMessage(`Account created! Welcome, ${data.user.firstName}!`);

      // Redirect to dashboard after brief delay
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = () => {
    // TODO: Implement Google authentication
    console.log('Continue with Google');
  };

  /* ── Shared eye-toggle icon ─────────────────────────────── */
  const EyeToggle = () => (
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
    >
      {showPassword ? (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0A9.97 9.97 0 015.12 5.12m3.29 3.29L12 12m-3.59-3.59L12 12m0 0l3.59 3.59M12 12l3.59-3.59m0 0a9.97 9.97 0 011.83-1.83m0 0L21 3"
          />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </svg>
      )}
    </button>
  );

  /* ── Input field style (390×40, radius 20, 0.5px #707070) ── */
  const inputStyle: React.CSSProperties = {
    height: 40,
    borderRadius: 20,
    border: '0.5px solid #707070',
    fontSize: 14,
    color: '#1a1a1a',
  };

  /* ── Button style (same border treatment as inputs) ──────── */
  const buttonStyle: React.CSSProperties = {
    width: 390,
    maxWidth: '100%',
    height: 40,
    borderRadius: 20,
    border: '0.5px solid #707070',
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      {/* Blurred Background Overlay */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-md" />

      {/* ── Modal Container ── 500×800, radius 23, shadow 0 8 8 black@16% ── */}
      <div
        className="relative bg-white z-10 flex flex-col items-center"
        style={{
          width: 500,
          height: 800,
          maxWidth: '100%',
          maxHeight: '100dvh',
          borderRadius: 23,
          boxShadow: '0px 8px 8px rgba(0, 0, 0, 0.16)',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
          aria-label="Close modal"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* ── FIXED HEADER (never changes between sign-in / sign-up) ── */}

        {/* Logo — 48 px from top, 252.66×53.15, horizontally centered */}
        <div className="flex-shrink-0 flex justify-center" style={{ marginTop: 48 }}>
          <Image
            src="/assets/logo.svg"
            alt="RadioDesignz"
            width={253}
            height={53}
            style={{ width: 252.66, height: 53.15 }}
            priority
          />
        </div>

        {/* Welcome text */}
        <h2 className="text-xl font-semibold text-gray-900 mt-7 flex-shrink-0">
          Welcome to RadioDesignz
        </h2>
        <p className="text-sm text-gray-500 mt-1 flex-shrink-0">Please enter your details</p>

        {/* Tab selector */}
        <div className="flex items-center gap-3 mt-6 flex-shrink-0">
          <button
            onClick={() => switchTab(true)}
            className={`px-5 py-1.5 text-sm font-medium rounded-full transition-all ${
              isSignIn
                ? 'border border-gray-900 text-gray-900'
                : 'border border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Sign in
          </button>
          <button
            onClick={() => switchTab(false)}
            className={`px-5 py-1.5 text-sm font-medium rounded-full transition-all ${
              !isSignIn
                ? 'border border-gray-900 text-gray-900'
                : 'border border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Sign up
          </button>
        </div>

        {/* ── Error / Success messages ─────────────────────────── */}
        {(error || successMessage) && (
          <div
            className="flex-shrink-0 mt-4 px-4 py-2 rounded-lg text-sm font-medium text-center"
            style={{
              maxWidth: 390,
              width: '100%',
              backgroundColor: error ? '#FEF2F2' : '#F0FDF4',
              color: error ? '#DC2626' : '#16A34A',
              border: `1px solid ${error ? '#FECACA' : '#BBF7D0'}`,
            }}
          >
            {error || successMessage}
          </div>
        )}

        {/* ── FORM wraps dynamic inputs + fixed buttons ──────────── */}
        <form
          onSubmit={isSignIn ? handleSignIn : handleSignUp}
          className="flex-1 w-full flex flex-col items-center mt-5 px-[55px] min-h-0"
        >
          {/* ── DYNAMIC INPUTS (only this area swaps) ──────────── */}
          <div className="w-full flex flex-col items-center">
            {isSignIn ? (
              /* ─── SIGN IN INPUTS ─── */
              <div className="w-full flex flex-col items-center gap-5">
                {/* Email / Phone */}
                <div className="w-full" style={{ maxWidth: 390 }}>
                  <label className="block text-xs text-gray-600 mb-1.5">Email / Phone number</label>
                  <input
                    type="text"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    className="w-full px-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                    style={inputStyle}
                    required
                  />
                </div>

                {/* Password */}
                <div className="w-full" style={{ maxWidth: 390 }}>
                  <label className="block text-xs text-gray-600 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      className="w-full px-4 pr-10 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                      style={inputStyle}
                      required
                    />
                    <EyeToggle />
                  </div>
                </div>

                {/* Remember me / Forgot password */}
                <div className="w-full flex items-center justify-between" style={{ maxWidth: 390 }}>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="mr-1.5 w-3 h-3 accent-gray-700 rounded"
                    />
                    <span className="text-xs text-gray-600">Remember me</span>
                  </label>
                  <button type="button" className="text-xs text-gray-600 hover:text-gray-900 transition-colors">
                    Forgot Password ?
                  </button>
                </div>
              </div>
            ) : (
              /* ─── SIGN UP INPUTS ─── */
              <div className="w-full flex flex-col items-center gap-5">
                {/* First name / Last name — side by side */}
                <div className="w-full flex gap-3" style={{ maxWidth: 390 }}>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-600 mb-1.5">First name</label>
                    <input
                      type="text"
                      value={signUpFirstName}
                      onChange={(e) => setSignUpFirstName(e.target.value)}
                      className="w-full px-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-600 mb-1.5">Last name</label>
                    <input
                      type="text"
                      value={signUpLastName}
                      onChange={(e) => setSignUpLastName(e.target.value)}
                      className="w-full px-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                      style={inputStyle}
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="w-full" style={{ maxWidth: 390 }}>
                  <label className="block text-xs text-gray-600 mb-1.5">Email address</label>
                  <input
                    type="email"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    className="w-full px-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                    style={inputStyle}
                    required
                  />
                </div>

                {/* Password */}
                <div className="w-full" style={{ maxWidth: 390 }}>
                  <label className="block text-xs text-gray-600 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      className="w-full px-4 pr-10 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                      style={inputStyle}
                      required
                    />
                    <EyeToggle />
                  </div>

                  {/* Password strength indicator */}
                  {signUpPassword.length > 0 && (
                    <div className="mt-2">
                      {/* Strength bar */}
                      <div className="flex gap-1 mb-1.5">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className="h-1 flex-1 rounded-full transition-colors"
                            style={{
                              backgroundColor:
                                level <= passwordStrength.score
                                  ? passwordStrength.color
                                  : '#E5E7EB',
                            }}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-medium" style={{ color: passwordStrength.color }}>
                        {passwordStrength.label}
                      </p>
                      {/* Requirements checklist */}
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                        {[
                          { key: 'minLength' as const, label: '10+ chars' },
                          { key: 'hasLower' as const, label: 'a-z' },
                          { key: 'hasUpper' as const, label: 'A-Z' },
                          { key: 'hasNumber' as const, label: '0-9' },
                          { key: 'hasSpecial' as const, label: '!@#$' },
                        ].map(({ key, label }) => (
                          <span
                            key={key}
                            className="text-[10px]"
                            style={{
                              color: passwordStrength.checks[key] ? '#22C55E' : '#9CA3AF',
                            }}
                          >
                            {passwordStrength.checks[key] ? '✓' : '○'} {label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Spacer — pushes buttons to vertical center of remaining space */}
          <div className="flex-1" />

          {/* ── FIXED FOOTER BUTTONS (centered between inputs & bottom) ── */}
          <div className="flex-shrink-0 flex flex-col items-center gap-3 w-full">
            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="font-medium text-sm text-gray-900 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={buttonStyle}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  {isSignIn ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (
                isSignIn ? 'Sign in' : 'Sign up'
              )}
            </button>

            {/* Continue with Google */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isLoading}
              className="font-medium text-sm text-gray-900 bg-white hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              style={buttonStyle}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Spacer — matches the one above for equal distribution */}
          <div className="flex-1" />
        </form>
      </div>
    </div>
  );
}

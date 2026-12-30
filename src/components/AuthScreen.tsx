import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, ArrowRight, Code2 } from 'lucide-react';
import { loginAccount, registerAccount, setAuthToken } from '../api';
import type { User } from '../types';

interface AuthScreenProps {
  onAuthenticated: (user: User) => void;
  onOpenSourcePreview: () => void;
}

const WORKSPACE_IMAGE = '/src/assets/images/scm_auth_workspace_1798647240968.jpg';

export function AuthScreen({ onAuthenticated, onOpenSourcePreview }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [about, setAbout] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Full name must be at least 2 characters.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'login'
          ? await loginAccount({ email: email.trim(), password })
          : await registerAccount({
              name: name.trim(),
              email: email.trim(),
              password,
              phoneNumber: phoneNumber.trim(),
              about: about.trim(),
            });

      setAuthToken(result.token);
      onAuthenticated(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete request.');
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(next: 'login' | 'register') {
    setMode(next);
    setError(null);
  }

  return (
    <div className="min-h-screen w-full scm-auth-bg grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Panel */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative overflow-hidden bg-slate-900">
        {!imgFailed ? (
          <img
            src={WORKSPACE_IMAGE}
            alt="Minimal sunlit desk with notebook and laptop"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-slate-950/20" />

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <div className="text-xl font-bold tracking-tight font-display">SmartContact</div>

          <div className="max-w-lg">
            <h1 className="text-4xl font-semibold tracking-tight leading-tight">
              Every relationship organized in one quiet, private directory.
            </h1>
            <p className="mt-4 text-base text-slate-200 leading-relaxed">
              Manage names, phone numbers, email addresses, street addresses, and personal notes with encrypted accounts and instant search.
            </p>
            <div className="mt-8 flex items-center gap-3 text-xs text-slate-300">
              <span>Encrypted passwords</span>
              <span aria-hidden="true">·</span>
              <span>Private per-user records</span>
              <span aria-hidden="true">·</span>
              <span>Spring Boot export included</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <span className="lg:hidden text-lg font-bold tracking-tight text-white font-display">
            SmartContact
          </span>
          <div className="ml-auto">
            <button
              type="button"
              onClick={onOpenSourcePreview}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              <span>Spring Boot Source</span>
            </button>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-10">
          <div className="scm-surface border border-white/10 rounded-2xl p-7 sm:p-8">
            <h2 className="text-3xl font-semibold tracking-tight text-white">
              {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {mode === 'login'
                ? 'Access your saved contacts and recent updates.'
                : 'Set up your private contact directory in under a minute.'}
            </p>

            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mt-6 grid grid-cols-2 p-1 bg-black/40 border border-white/10 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`py-2 text-sm font-medium rounded-md whitespace-nowrap cursor-pointer ${
                  mode === 'login'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`py-2 text-sm font-medium rounded-md whitespace-nowrap cursor-pointer ${
                  mode === 'register'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-500/30 bg-red-950/50 px-4 py-3 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-slate-200 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Elena Martinez"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-sm font-medium text-slate-200 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                    className="w-full rounded-lg border border-white/15 bg-black/40 pl-3.5 pr-11 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <>
                  <div>
                    <label htmlFor="auth-phone" className="block text-sm font-medium text-slate-200 mb-1.5">
                      Phone Number <span className="text-slate-500 font-normal">(optional)</span>
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 555 204 8810"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                    />
                  </div>

                  <div>
                    <label htmlFor="auth-about" className="block text-sm font-medium text-slate-200 mb-1.5">
                      Role or Bio <span className="text-slate-500 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="auth-about"
                      rows={2}
                      value={about}
                      onChange={(e) => setAbout(e.target.value)}
                      placeholder="Short note about your workspace"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
              >
                <span>
                  {submitting
                    ? mode === 'login'
                      ? 'Signing in...'
                      : 'Creating account...'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account'}
                </span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>

        <p className="text-xs text-slate-500 text-center">
          Smart Contact Management System · Private user-scoped storage
        </p>
      </div>
    </div>
  );
}

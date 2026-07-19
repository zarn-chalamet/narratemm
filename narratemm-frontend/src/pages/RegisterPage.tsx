import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ArrowRight, Check } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Logo } from '../components/ui/Logo';
import { GoogleIcon } from '../components/icons/GoogleIcon';
import { FacebookIcon } from '../components/icons/FacebookIcon';

// ═══════════════════════════════════════════════════════════════
// FLOATING LABEL INPUT
// ═══════════════════════════════════════════════════════════════
interface FloatingInputProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  icon?: React.ReactNode;
  error?: boolean;
  compact?: boolean;
}

const FloatingInput: React.FC<FloatingInputProps> = ({
  id, label, type = 'text', value, onChange, autoComplete, icon, error, compact,
}) => {
  const [focused, setFocused] = useState(false);
  const isFloating = focused || value.length > 0;

  return (
    <div
      className={`
        relative rounded-2xl bg-[#0d0d14] border transition-all duration-200
        ${error 
          ? 'border-red-500/50' 
          : focused 
            ? 'border-violet-500/60 shadow-[0_0_0_4px_rgba(139,92,246,0.08)]' 
            : 'border-white/[0.08] hover:border-white/[0.15]'
        }
      `}
    >
      <label
        htmlFor={id}
        className={`
          absolute pointer-events-none transition-all duration-200 font-medium
          ${compact ? 'left-4' : 'left-5'}
          ${isFloating
            ? 'top-2 text-[10px] uppercase tracking-widest text-violet-400'
            : 'top-1/2 -translate-y-1/2 text-sm text-gray-500'
          }
        `}
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoComplete={autoComplete}
        aria-invalid={error || undefined}
        className={`
          w-full bg-transparent text-white text-sm font-medium focus:outline-none
          ${compact ? 'px-4 pt-5 pb-2 pr-10' : 'px-5 pt-6 pb-2.5 pr-12'}
        `}
      />
      {icon && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
          {icon}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, loginWithGoogle, loginWithFacebook, isLoading, error, clearError } = useAuthStore();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [localError, setLocalError] = useState('');
  const [socialLoading, setSocialLoading] = useState<'google' | 'facebook' | null>(null);

  const passwordChecks = [
    { label: '8+ chars', met: password.length >= 8 },
    { label: 'Uppercase', met: /[A-Z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
  ];
  const passwordStrength = passwordChecks.filter(c => c.met).length;

  const handleSocial = async (provider: 'google' | 'facebook') => {
    setSocialLoading(provider);
    setLocalError('');
    try {
      if (provider === 'google') await loginWithGoogle();
      else await loginWithFacebook();
      navigate('/dashboard');
    } catch (err: any) {
      setLocalError(err.message || `${provider} sign up failed`);
    } finally {
      setSocialLoading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();

    if (!firstName || !lastName || !email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }
    if (!passwordChecks.every(c => c.met)) {
      setLocalError('Password does not meet requirements');
      return;
    }
    if (!agreed) {
      setLocalError('Please agree to the terms');
      return;
    }

    try {
      await register(`${firstName} ${lastName}`, email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Registration failed');
    }
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-[#050507] flex overflow-hidden">
      {/* ═══════════ LEFT — Form Panel ═══════════ */}
      <div className="relative flex-1 lg:flex-[1] flex flex-col z-10 min-w-0">
        {/* Top bar — aligned to form column */}
        <div className="w-full max-w-md mx-auto flex items-center justify-between px-6 sm:px-8 pt-6 sm:pt-8 lg:pt-10 animate-fade-in-up">
          <Logo size="sm" linkTo="/" />
          <Link
            to="/login"
            className="text-xs sm:text-sm text-gray-500 hover:text-white transition-colors font-medium"
          >
            Have an account? <span className="text-violet-400 hover:text-violet-300 font-semibold">Sign in</span>
          </Link>
        </div>

        {/* CENTERED form */}
        <div className="flex-1 flex items-center justify-center px-6 sm:px-8 py-8">
          <div className="w-full max-w-sm animate-fade-in-up stagger-1">
            <p className="text-[10px] sm:text-xs font-bold text-violet-400 uppercase tracking-[0.2em] mb-3">
              Start for free
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-[1.05] tracking-tight mb-2">
              Create account<span className="text-violet-400">.</span>
            </h1>
            <p className="text-sm text-gray-500 mb-6">
              Join thousands of Myanmar creators.
            </p>

            {displayError && (
              <div className="flex items-center gap-3 p-3.5 mb-5 bg-red-500/[0.06] border border-red-500/30 rounded-xl animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-xs text-red-300">{displayError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <FloatingInput
                  id="firstName"
                  label="First name"
                  value={firstName}
                  onChange={setFirstName}
                  autoComplete="given-name"
                  compact
                />
                <FloatingInput
                  id="lastName"
                  label="Last name"
                  value={lastName}
                  onChange={setLastName}
                  autoComplete="family-name"
                  compact
                />
              </div>

              <FloatingInput
                id="email"
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                autoComplete="email"
              />

              <FloatingInput
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                icon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-1 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              {password && (
                <div className="pt-1 space-y-2 animate-fade-in">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          i <= passwordStrength
                            ? passwordStrength === 1 ? 'bg-red-500'
                              : passwordStrength === 2 ? 'bg-yellow-500'
                              : 'bg-emerald-500'
                            : 'bg-white/[0.06]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    {passwordChecks.map((c) => (
                      <span
                        key={c.label}
                        className={`text-[10px] font-medium flex items-center gap-1 transition-colors ${
                          c.met ? 'text-emerald-400' : 'text-gray-600'
                        }`}
                      >
                        {c.met && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                        {c.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <label className="flex items-start gap-2.5 cursor-pointer pt-3 group">
                <div className="relative flex-shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className={`w-4 h-4 rounded border transition-all ${
                    agreed 
                      ? 'bg-violet-500 border-violet-500' 
                      : 'bg-[#0d0d14] border-white/[0.15] group-hover:border-white/[0.3]'
                  }`}>
                    {agreed && <Check className="w-3 h-3 text-white absolute top-0.5 left-0.5" strokeWidth={3} />}
                  </div>
                </div>
                <span className="text-[11px] text-gray-400 leading-relaxed">
                  I agree to the{' '}
                  <a href="#" className="text-violet-400 hover:text-violet-300 font-medium">Terms</a>
                  {' '}and{' '}
                  <a href="#" className="text-violet-400 hover:text-violet-300 font-medium">Privacy Policy</a>
                </span>
              </label>

              <div className="flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => handleSocial('google')}
                  disabled={isLoading || !!socialLoading}
                  aria-label="Sign up with Google"
                  className="px-5 py-3.5 rounded-full bg-[#0d0d14] hover:bg-[#12121a] border border-white/[0.08] hover:border-white/[0.15] text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {socialLoading === 'google' ? (
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : (
                    <GoogleIcon />
                  )}
                </button>

                <button
                  type="submit"
                  disabled={isLoading || !!socialLoading}
                  className="group flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-violet-500 hover:bg-violet-400 text-white font-semibold text-sm shadow-[0_10px_40px_-10px_rgba(139,92,246,0.6)] hover:shadow-[0_15px_50px_-10px_rgba(139,92,246,0.8)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSocial('facebook')}
                disabled={isLoading || !!socialLoading}
                className="w-full mt-2 flex items-center justify-center gap-2 py-3 rounded-full border border-white/[0.06] text-xs text-gray-500 hover:text-white hover:border-white/[0.15] transition-all disabled:opacity-50"
              >
                {socialLoading === 'facebook' ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <FacebookIcon className="w-3.5 h-3.5" />
                )}
                Continue with Facebook
              </button>
            </form>
          </div>
        </div>

        {/* Footer — aligned to form column */}
        <div className="w-full max-w-md mx-auto hidden lg:flex items-center justify-between text-[11px] text-gray-600 px-6 sm:px-8 pb-6 sm:pb-8 lg:pb-10 animate-fade-in-up stagger-3">
          <span>© {new Date().getFullYear()} NarrateMM</span>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-gray-400 transition-colors">About</Link>
            <a href="#" className="hover:text-gray-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gray-400 transition-colors">Terms</a>
          </div>
        </div>
      </div>

      {/* ═══════════ RIGHT — Hero Panel ═══════════ */}
      <div className="hidden lg:block relative lg:flex-[1.15] xl:flex-[1.2] overflow-hidden min-w-0">
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          <defs>
            <clipPath id="curve-clip-reg">
              <path d="M 20,0 Q 0,50 20,100 L 100,100 L 100,0 Z" />
            </clipPath>
            <linearGradient id="aurora-reg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2a0a4a" />
              <stop offset="50%" stopColor="#4a0d6c" />
              <stop offset="100%" stopColor="#0a0518" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="url(#aurora-reg)" clipPath="url(#curve-clip-reg)" />
        </svg>

        <svg className="absolute inset-0 w-full h-full opacity-30" preserveAspectRatio="none" viewBox="0 0 100 100">
          <path
            d="M 18,0 Q -2,50 18,100"
            stroke="rgba(196,181,253,0.8)"
            strokeWidth="0.15"
            strokeDasharray="0.5,0.8"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="absolute top-1/4 right-10 w-96 h-96 bg-fuchsia-500/30 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-500/30 rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }} />

        <div className="absolute inset-0 mesh-bg opacity-40" style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 25% 100%)' }} />

        {/* SAFE ZONE */}
        <div className="relative z-10 h-full flex flex-col justify-between pl-[26%] pr-10 xl:pr-16 py-10 xl:py-14">
          {/* Top badge */}
          <div className="flex justify-end animate-fade-in-up stagger-2">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/10">
              <span className="text-sm">🎁</span>
              <span className="text-[11px] font-semibold text-white/80 uppercase tracking-wider">
                Free Forever Plan
              </span>
            </div>
          </div>

          {/* Hero content */}
          <div className="animate-fade-in-up stagger-3 space-y-8">
            <h2 className="font-display text-5xl xl:text-6xl font-bold text-white leading-[1.1] tracking-tight">
              Your first
              <br />
              <span className="italic font-light text-violet-200/90">recap </span>
              <br />
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
                in 3 minutes.
              </span>
            </h2>

            {/* Feature list */}
            <div className="space-y-3 pt-2">
              {[
                'AI transcription in Myanmar & English',
                'Natural voice-overs in 4 styles',
                'Perfect Burmese subtitle rendering',
                'Export for TikTok, YouTube & Reels',
              ].map((feature, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 animate-fade-in-up"
                  style={{ animationDelay: `${0.4 + i * 0.1}s` }}
                >
                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-500/30">
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                  <span className="text-sm text-white/80">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom — subtle inline watermark */}
          <div className="flex items-center justify-end gap-2 animate-fade-in-up stagger-4">
            <span className="font-display text-sm font-bold text-white/25 tracking-tight">
              NMM
            </span>
            <span className="w-px h-3 bg-white/15" />
            <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-white/25">
              v1.0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
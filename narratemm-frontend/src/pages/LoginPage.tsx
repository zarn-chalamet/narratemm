import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ArrowRight, Sparkles, Zap, Globe } from 'lucide-react';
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
}

const FloatingInput: React.FC<FloatingInputProps> = ({
  id, label, type = 'text', value, onChange, autoComplete, icon, error,
}) => {
  const [focused, setFocused] = useState(false);
  const isFloating = focused || value.length > 0;

  return (
    <div className="relative">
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
            absolute left-5 pointer-events-none transition-all duration-200 font-medium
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
          className="w-full bg-transparent px-5 pt-6 pb-2.5 pr-12 text-white text-sm font-medium focus:outline-none"
        />
        {icon && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle, loginWithFacebook, isLoading, error, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [socialLoading, setSocialLoading] = useState<'google' | 'facebook' | null>(null);

  const handleSocial = async (provider: 'google' | 'facebook') => {
    setSocialLoading(provider);
    setLocalError('');
    try {
      if (provider === 'google') await loginWithGoogle();
      else await loginWithFacebook();
      navigate('/dashboard');
    } catch (err: any) {
      setLocalError(err.message || `${provider} login failed`);
    } finally {
      setSocialLoading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();
    if (!email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Invalid email or password');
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
            to="/register"
            className="text-xs sm:text-sm text-gray-500 hover:text-white transition-colors font-medium"
          >
            Not a member? <span className="text-violet-400 hover:text-violet-300 font-semibold">Sign up</span>
          </Link>
        </div>

        {/* CENTERED form */}
        <div className="flex-1 flex items-center justify-center px-6 sm:px-8">
          <div className="w-full max-w-sm animate-fade-in-up stagger-1">
            <p className="text-[10px] sm:text-xs font-bold text-violet-400 uppercase tracking-[0.2em] mb-3">
              Welcome back
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-[1.05] tracking-tight mb-2">
              Sign in<span className="text-violet-400">.</span>
            </h1>
            <p className="text-sm text-gray-500 mb-8">
              Continue creating for Myanmar audiences.
            </p>

            {displayError && (
              <div className="flex items-center gap-3 p-3.5 mb-5 bg-red-500/[0.06] border border-red-500/30 rounded-xl animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-xs text-red-300">{displayError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <FloatingInput
                id="email"
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                autoComplete="email"
                error={!!displayError}
              />
              <FloatingInput
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                error={!!displayError}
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

              <div className="flex justify-end pt-1">
                <Link
                  to="/forgot-password"
                  className="text-xs text-gray-500 hover:text-violet-400 font-medium transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => handleSocial('google')}
                  disabled={isLoading || !!socialLoading}
                  aria-label="Sign in with Google"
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
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSocial('facebook')}
                disabled={isLoading || !!socialLoading}
                className="w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-full border border-white/[0.06] text-xs text-gray-500 hover:text-white hover:border-white/[0.15] transition-all disabled:opacity-50"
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
        {/* Curved background */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          <defs>
            <clipPath id="curve-clip">
              <path d="M 20,0 Q 0,50 20,100 L 100,100 L 100,0 Z" />
            </clipPath>
            <linearGradient id="aurora" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e0a3c" />
              <stop offset="50%" stopColor="#3b0d5c" />
              <stop offset="100%" stopColor="#0a0518" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="url(#aurora)" clipPath="url(#curve-clip)" />
        </svg>

        {/* Dotted curve line */}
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

        {/* Glow blobs */}
        <div className="absolute top-1/4 right-10 w-96 h-96 bg-violet-500/30 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-fuchsia-500/25 rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }} />

        <div className="absolute inset-0 mesh-bg opacity-40" style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 25% 100%)' }} />

        {/* SAFE ZONE */}
        <div className="relative z-10 h-full flex flex-col justify-between pl-[26%] pr-10 xl:pr-16 py-10 xl:py-14">
          {/* Top badge */}
          <div className="flex justify-end animate-fade-in-up stagger-2">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/10">
              <span className="relative flex w-1.5 h-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
              </span>
              <span className="text-[11px] font-semibold text-white/80 uppercase tracking-wider">
                Live for Creators
              </span>
            </div>
          </div>

          {/* Hero content */}
          <div className="animate-fade-in-up stagger-3 space-y-8">
            <h2 className="font-display text-5xl xl:text-6xl font-bold text-white leading-[1.1] tracking-tight">
              Stories,
              <br />
              <span className="italic font-light text-violet-200/90">retold </span>
              <br />
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
                faster than ever.
              </span>
            </h2>

            <p className="text-base text-white/60 max-w-md leading-relaxed">
              AI-powered recap generation designed for Myanmar's next generation of creators.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                { icon: Sparkles, label: 'AI-Powered' },
                { icon: Zap, label: '3 min export' },
                { icon: Globe, label: 'Myanmar + English' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-sm"
                >
                  <Icon className="w-3.5 h-3.5 text-violet-300" />
                  <span className="text-xs font-medium text-white/80">{label}</span>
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
import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'google' | 'facebook';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'group relative inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050507] whitespace-nowrap';

  const variants = {
    primary:
      'bg-violet-500 hover:bg-violet-400 text-white shadow-[0_10px_40px_-10px_rgba(139,92,246,0.6)] hover:shadow-[0_15px_50px_-10px_rgba(139,92,246,0.8)] hover:-translate-y-0.5',
    secondary:
      'bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/[0.08] hover:border-white/[0.15] backdrop-blur-sm',
    outline:
      'bg-transparent border border-violet-500/40 text-violet-300 hover:bg-violet-500/10 hover:border-violet-500/60 hover:text-violet-200',
    ghost:
      'text-gray-400 hover:text-white hover:bg-white/[0.05]',
    google:
      'bg-white hover:bg-gray-50 text-gray-800 shadow-sm hover:shadow-md',
    facebook:
      'bg-[#1877f2] hover:bg-[#166fe5] text-white shadow-lg shadow-blue-500/25',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-7 py-3.5 text-sm gap-2.5',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : leftIcon ? (
        <span className="flex-shrink-0 transition-transform group-hover:-translate-x-0.5">{leftIcon}</span>
      ) : null}
      {children}
      {rightIcon && !isLoading && (
        <span className="flex-shrink-0 transition-transform group-hover:translate-x-0.5">{rightIcon}</span>
      )}
    </button>
  );
};
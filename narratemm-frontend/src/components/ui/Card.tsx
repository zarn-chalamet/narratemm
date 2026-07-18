import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  variant?: 'default' | 'glass' | 'gradient' | 'elevated';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hover = false,
  onClick,
  variant = 'default',
}) => {
  const variants = {
    default: 'bg-[#14141c] border border-[#25253a]',
    glass: 'glass-card border border-white/5',
    gradient: 'gradient-border',
    elevated: 'bg-gradient-to-br from-[#1a1a26] to-[#12121a] border border-[#25253a] shadow-xl shadow-black/20',
  };

  return (
    <div
      className={`
        relative rounded-2xl overflow-hidden
        ${variants[variant]}
        ${hover ? 'hover:border-violet-500/40 hover:shadow-2xl hover:shadow-violet-500/10 cursor-pointer transition-all duration-300 hover:-translate-y-0.5' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`p-6 border-b border-[#25253a] ${className}`}>{children}</div>
);

export const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <div className={`p-6 ${className}`}>{children}</div>;

export const CardFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`p-6 border-t border-[#25253a] ${className}`}>{children}</div>
);
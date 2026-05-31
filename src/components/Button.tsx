import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  ...props
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-medium rounded-lg focus:outline-none transition-all duration-200 select-none cursor-pointer';
  
  const variants = {
    primary: 'bg-school-600 hover:bg-school-700 text-white shadow-sm hover:shadow active:scale-[0.98] border border-transparent',
    secondary: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-transparent active:scale-[0.98]',
    outline: 'border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-700 shadow-sm active:scale-[0.98]',
    danger: 'bg-rose-600 hover:bg-rose-750 text-white shadow-sm hover:shadow active:scale-[0.98] border border-transparent',
    ghost: 'hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-transparent'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${widthStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

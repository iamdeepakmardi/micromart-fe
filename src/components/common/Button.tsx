import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'dark' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const variantStyles = {
    primary: 'bg-[#FFE600] text-black hover:bg-[#FFF275]',
    secondary: 'bg-white text-black hover:bg-neutral-100',
    accent: 'bg-[#22C55E] text-black hover:bg-[#4ADE80]',
    danger: 'bg-[#FB7185] text-black hover:bg-[#FDA4AF]',
    dark: 'bg-[#121212] text-white hover:bg-neutral-800',
    outline: 'bg-transparent text-black hover:bg-neutral-200',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs font-bold gap-1.5',
    md: 'px-4 py-2 text-sm font-bold gap-2',
    lg: 'px-6 py-3 text-base font-extrabold gap-2.5',
  };

  return (
    <button
      className={`neo-btn rounded-none ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

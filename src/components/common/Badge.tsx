import React from 'react';

interface BadgeProps {
  variant?: 'yellow' | 'mint' | 'lavender' | 'pink' | 'black' | 'white';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'yellow',
  children,
  className = '',
}) => {
  const colors = {
    yellow: 'bg-[#FFE600] text-black border-black',
    mint: 'bg-[#86EFAC] text-black border-black',
    lavender: 'bg-[#DDD6FE] text-black border-black',
    pink: 'bg-[#FECDD3] text-black border-black',
    black: 'bg-black text-white border-black',
    white: 'bg-white text-black border-black',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-mono font-extrabold border-2 shadow-[2px_2px_0px_0px_#000] uppercase tracking-wider ${colors[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

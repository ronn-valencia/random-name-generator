import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '',
  disabled,
  ...props 
}) => {
  const baseStyles = "relative font-serif font-bold uppercase tracking-widest transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group overflow-hidden border-2 rounded-lg";
  
  const variants = {
    // Primary: Gold Border, Transparent BG (Elegant)
    primary: "border-theatre-gold text-theatre-gold hover:bg-theatre-gold hover:text-theatre-black shadow-[0_0_15px_rgba(251,191,36,0.2)] hover:shadow-[0_0_25px_rgba(251,191,36,0.5)]",
    
    // Danger: Red Solid (Action/Curtain Call)
    danger: "bg-theatre-red border-theatre-red text-white hover:bg-red-800 hover:border-red-800 shadow-[0_0_15px_rgba(127,29,29,0.4)]",
    
    // Ghost: Subtle
    ghost: "border-transparent text-theatre-cream/60 hover:text-theatre-gold hover:bg-theatre-gold/10"
  };

  const widthClass = fullWidth ? "w-full py-4 text-xl" : "px-6 py-2 text-sm";

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${widthClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
      {/* Shine effect */}
      <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
    </button>
  );
};
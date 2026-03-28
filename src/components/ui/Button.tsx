import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  loading = false,
  disabled = false,
  icon,
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-display font-bold rounded-xl transition-all duration-300 shadow-card';
  
  const variantStyles = {
    primary: 'bg-gradient-to-br from-ink-brown to-ink-light text-parchment border-2 border-gold-leaf hover:shadow-gold',
    secondary: 'bg-gradient-to-br from-parchment-dark to-parchment text-ink-brown border-2 border-ink-brown/30 hover:bg-parchment-dark/70',
    danger: 'bg-gradient-to-br from-vermilion to-vermilion/80 text-white border-2 border-vermilion hover:shadow-lg',
    success: 'bg-gradient-to-br from-forest to-forest/80 text-white border-2 border-forest hover:shadow-lg',
  };

  const sizeStyles = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const disabledStyles = disabled || loading 
    ? 'opacity-50 cursor-not-allowed hover:shadow-card' 
    : 'hover:scale-105 active:scale-95';

  return (
    <motion.button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${disabledStyles} ${className}`}
      whileHover={!disabled && !loading ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <motion.span
          className="w-5 h-5 border-2 border-current border-t-transparent rounded-full mr-2"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      )}
      
      {icon && !loading && (
        <span className="mr-2 text-lg">{icon}</span>
      )}
      
      {children}
    </motion.button>
  );
}

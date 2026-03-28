import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface MedievalFrameProps {
  children: ReactNode;
  variant?: 'gold' | 'wood' | 'stone';
  label?: string;
  showAge?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

export default function MedievalFrame({
  children,
  variant = 'gold',
  label,
  showAge,
  size = 'md',
  className = '',
  onClick,
}: MedievalFrameProps) {
  const sizeClasses = {
    sm: 'w-32 h-40',
    md: 'w-64 h-80',
    lg: 'w-full max-w-md aspect-[3/4]',
  };

  const variantClasses = {
    gold: 'border-[12px] border-gold-leaf',
    wood: 'border-[12px] border-ink-brown',
    stone: 'border-[12px] border-gray-600',
  };

  const frameGradient = {
    gold: 'bg-gradient-to-br from-[#D4A843] via-[#FFD54F] to-[#D4A843]',
    wood: 'bg-gradient-to-br from-[#5D4037] via-[#795548] to-[#5D4037]',
    stone: 'bg-gradient-to-br from-[#6B7280] via-[#9CA3AF] to-[#6B7280]',
  };

  return (
    <motion.div
      whileHover={onClick ? { scale: 1.02 } : {}}
      whileTap={onClick ? { scale: 0.98 } : {}}
      onClick={onClick}
      className={`relative ${sizeClasses[size]} ${className} cursor-${onClick ? 'pointer' : 'default'}`}
    >
      {/* 外框 */}
      <div
        className={`absolute inset-0 ${variantClasses[variant]} ${frameGradient[variant]} rounded-sm shadow-painting`}
        style={{ borderRadius: '2px' }}
      >
        {/* 内框细线 */}
        <div className="absolute inset-0 border-2 border-ink-brown/50 m-1 rounded-sm pointer-events-none" />
        
        {/* 画布区域 */}
        <div className="absolute inset-3 bg-canvas overflow-hidden shadow-inner">
          {children}
        </div>
      </div>

      {/* 画作标签 */}
      {label && (
        <div className="absolute -bottom-8 left-0 right-0 text-center">
          <div className="font-display text-sm text-ink-brown bg-parchment-dark px-4 py-1 rounded inline-block">
            {label}
          </div>
          {showAge && (
            <div className="font-body text-xs text-ink-light mt-1">
              约 9 世纪
            </div>
          )}
        </div>
      )}

      {/* 装饰性角落 */}
      <div className="absolute -top-1 -left-1 w-4 h-4 bg-gold-leaf rounded-full opacity-50" />
      <div className="absolute -top-1 -right-1 w-4 h-4 bg-gold-leaf rounded-full opacity-50" />
      <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-gold-leaf rounded-full opacity-50" />
      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gold-leaf rounded-full opacity-50" />
    </motion.div>
  );
}

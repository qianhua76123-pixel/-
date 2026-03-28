import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number; // 0-100
  label?: string;
  showValue?: boolean;
  color?: 'gold' | 'green' | 'red' | 'blue';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export default function ProgressBar({
  progress = 0,
  label,
  showValue = false,
  color = 'gold',
  size = 'md',
  animated = true,
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  const colorClasses = {
    gold: 'from-gold-leaf to-gold-leaf/80',
    green: 'from-forest to-forest/80',
    red: 'from-vermilion to-vermilion/80',
    blue: 'from-indigo to-indigo/80',
  };

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  return (
    <div className="w-full">
      {/* 标签 */}
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && (
            <span className="font-ui text-xs text-ink-light">{label}</span>
          )}
          {showValue && (
            <span className="font-ui text-xs text-ink-brown font-bold">
              {Math.round(clampedProgress)}%
            </span>
          )}
        </div>
      )}

      {/* 进度条容器 */}
      <div className={`w-full bg-parchment-dark rounded-full overflow-hidden ${sizeClasses[size]}`}>
        {/* 进度条 */}
        {animated ? (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${clampedProgress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className={`h-full bg-gradient-to-r ${colorClasses[color]} rounded-full relative`}
          >
            {/* 光泽效果 */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            
            {/* 脉冲效果 */}
            <motion.div
              className="absolute right-0 top-0 bottom-0 w-2 bg-white/30 blur-sm"
              animate={{ x: [-10, 0] }}
              transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
            />
          </motion.div>
        ) : (
          <div
            className={`h-full bg-gradient-to-r ${colorClasses[color]} rounded-full`}
            style={{ width: `${clampedProgress}%` }}
          />
        )}
      </div>
    </div>
  );
}

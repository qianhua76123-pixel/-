import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TimerProps {
  timeRemaining: number; // 毫秒
  isPaused?: boolean;
  onTimeout?: () => void;
  warningThreshold?: number; // 毫秒，默认 5 秒
}

export default function Timer({
  timeRemaining,
  isPaused = false,
  onTimeout,
  warningThreshold = 5000,
}: TimerProps) {
  const [seconds, setSeconds] = useState(Math.ceil(timeRemaining / 1000));
  const [isWarning, setIsWarning] = useState(false);

  useEffect(() => {
    const secs = Math.ceil(timeRemaining / 1000);
    setSeconds(secs);
    
    // 判断是否进入警告状态
    setIsWarning(timeRemaining <= warningThreshold);
  }, [timeRemaining, warningThreshold]);

  useEffect(() => {
    if (isPaused) return;

    if (timeRemaining <= 0) {
      onTimeout?.();
      return;
    }

    const interval = setInterval(() => {
      // 计时器逻辑在 store 中处理，这里只负责显示
    }, 100);

    return () => clearInterval(interval);
  }, [isPaused, timeRemaining, onTimeout]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      className="flex items-center gap-2 font-display text-xl"
      animate={isWarning ? { scale: [1, 1.1, 1] } : {}}
      transition={{
        duration: 0.5,
        repeat: isWarning ? Infinity : 0,
        repeatType: 'reverse',
      }}
    >
      {/* 沙漏图标 */}
      <motion.div
        animate={isWarning ? { rotate: [0, 10, -10, 0] } : {}}
        transition={{ duration: 0.3, repeat: isWarning ? Infinity : 0 }}
        className="text-2xl"
      >
        ⏳
      </motion.div>

      {/* 时间数字 */}
      <span className={isWarning ? 'text-vermilion font-bold' : 'text-ink-brown'}>
        {formatTime(timeRemaining)}
      </span>

      {/* 警告效果 */}
      <AnimatePresence>
        {isWarning && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="w-2 h-2 bg-vermilion rounded-full animate-pulse"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

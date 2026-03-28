import { motion, AnimatePresence } from 'framer-motion';

interface HealthBarProps {
  lives: number;
  maxLives?: number;
  variant?: 'hearts' | 'bars';
}

export default function HealthBar({
  lives,
  maxLives = 5,
  variant = 'hearts',
}: HealthBarProps) {
  return (
    <div className="flex items-center gap-2">
      <AnimatePresence mode="popLayout">
        {Array.from({ length: maxLives }).map((_, index) => {
          const isFilled = index < lives;
          const isCritical = maxLives === 1; // 第二关只有一颗心

          return (
            <motion.div
              key={index}
              initial={{ scale: 0 }}
              animate={{
                scale: isFilled ? 1 : 0.8,
                opacity: isFilled ? 1 : 0.3,
              }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: 500,
                damping: 25,
              }}
              className={`text-2xl ${
                isCritical ? 'text-gold-leaf animate-glow-pulse' : 'text-vermilion'
              }`}
            >
              {isFilled ? '♥' : '♡'}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

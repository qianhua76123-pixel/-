'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CatEscapeAnimationProps {
  animationType?: 'spiral' | 'jump' | 'shadow' | 'walk' | 'proud' | 'hop' | 'dash' | 'leap';
  onComplete?: () => void;
  catName?: string;
}

/**
 * 猫逃跑动画（占位符版本）
 * 后续替换为实际动画资源
 */
export default function CatEscapeAnimation({
  animationType = 'jump',
  onComplete,
  catName = '凯尔经猫',
}: CatEscapeAnimationProps) {
  const [stage, setStage] = useState(0); // 0: 准备，1: 跳出，2: 落地，3: 跑走

  useEffect(() => {
    // 动画时间线
    const timeline = [
      { stage: 0, delay: 0 },      // 准备动作
      { stage: 1, delay: 500 },    // 跳出画框
      { stage: 2, delay: 1200 },   // 落地
      { stage: 3, delay: 1800 },   // 跑走
    ];

    const timers = timeline.map(({ stage: s, delay }) =>
      setTimeout(() => {
        setStage(s);
        if (s === 3) {
          setTimeout(() => onComplete?.(), 1000);
        }
      }, delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  // 根据动画类型选择猫的表情和动作
  const getCatEmoji = () => {
    switch (animationType) {
      case 'spiral': return '🐱';
      case 'jump': return '🐈';
      case 'shadow': return '😼';
      case 'walk': return '🐈‍⬛';
      case 'proud': return '😽';
      case 'hop': return '🐱';
      case 'dash': return '🐈';
      case 'leap': return '😸';
      default: return '🐱';
    }
  };

  // 动画轨迹
  const getAnimationVariants = () => {
    switch (animationType) {
      case 'spiral':
        return {
          initial: { scale: 0.8, opacity: 0, rotate: 0 },
          animate: {
            scale: [0.8, 1.2, 1, 0.8],
            opacity: [0, 1, 1, 0],
            rotate: [0, 360, 720, 1080],
            x: [0, 50, 100, 200],
            y: [0, -100, 0, 50],
          },
        };
      case 'jump':
        return {
          initial: { scale: 0.8, opacity: 0, y: 0 },
          animate: {
            scale: [0.8, 1.3, 1, 0.9],
            opacity: [0, 1, 1, 0],
            y: [0, -150, 0, 100],
            x: [0, 0, 100, 250],
          },
        };
      case 'shadow':
        return {
          initial: { scale: 1, opacity: 0.3, y: 0 },
          animate: {
            scale: [1, 1.5, 2, 0.5],
            opacity: [0.3, 0.8, 0.5, 0],
            y: [0, 50, 100, 150],
            x: [0, -50, -100, -200],
          },
        };
      default:
        return {
          initial: { scale: 0.8, opacity: 0, x: 0, y: 0 },
          animate: {
            scale: [0.8, 1.2, 1, 0.8],
            opacity: [0, 1, 1, 0],
            x: [0, 50, 150, 300],
            y: [0, -80, 0, 50],
          },
        };
    }
  };

  const variants = getAnimationVariants();

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
      <AnimatePresence>
        {stage < 3 && (
          <>
            {/* 画框裂开效果 */}
            {stage >= 1 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute w-[500px] h-[667px] border-8 border-gold-leaf/50"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
                }}
              >
                <div className="absolute inset-0 border-2 border-vermilion/30" style={{
                  clipPath: 'polygon(20% 0, 80% 0, 100% 100%, 0 100%)',
                }} />
              </motion.div>
            )}

            {/* 猫动画 */}
            <motion.div
              variants={variants}
              initial="initial"
              animate="animate"
              transition={{
                duration: 2,
                times: [0, 0.5, 0.75, 1],
                ease: [0.34, 1.56, 0.64, 1],
              }}
              className="absolute text-8xl"
              style={{
                filter: stage === 2 ? 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))' : undefined,
              }}
            >
              {getCatEmoji()}
            </motion.div>

            {/* 粒子效果（简化版） */}
            {stage >= 1 && stage < 3 && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                    animate={{
                      opacity: [1, 0.5, 0],
                      scale: [0, 1, 0.5],
                      x: (Math.random() - 0.5) * 200,
                      y: (Math.random() - 0.5) * 200,
                    }}
                    transition={{
                      duration: 1,
                      delay: i * 0.1,
                    }}
                    className="absolute w-4 h-4 bg-gold-leaf rounded-full"
                    style={{
                      left: '50%',
                      top: '50%',
                    }}
                  />
                ))}
              </div>
            )}

            {/* 猫爪印轨迹 */}
            {stage >= 2 && (
              <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-8">
                {[...Array(4)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 * i }}
                    className="text-2xl text-ink-brown/50"
                  >
                    🐾
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </AnimatePresence>

      {/* 逃跑完成提示 */}
      <AnimatePresence>
        {stage === 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-32 text-center"
          >
            <p className="font-display text-2xl text-ink-brown mb-2">
              {catName}已逃离博物馆！
            </p>
            <p className="font-body text-sm text-ink-light">
              已收入猫咪图鉴
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

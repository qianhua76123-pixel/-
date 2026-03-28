'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface DistractionLayerProps {
  enabled: boolean;
  onInkClick?: () => void;
}

interface InkSplat {
  id: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
}

/**
 * 第二关干扰效果层
 * - 灯光闪烁（每15秒，画面亮度骤降至30%再恢复，0.8s）
 * - 画面微晃（每20秒，画布轻微随机偏移 ±3px，2s）
 * - 猫遮挡（每25秒，一只猫从画面前方走过，1.5s）
 * - 墨渍（每30秒，墨点溅在画面上，需点击擦除）
 * - 蜡烛摇曳（持续，画面边缘光影随机变化）
 */
export default function DistractionLayer({ enabled, onInkClick }: DistractionLayerProps) {
  const [lightFlicker, setLightFlicker] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [catWalking, setCatWalking] = useState(false);
  const [inkSplats, setInkSplats] = useState<InkSplat[]>([]);
  const inkIdCounter = useRef(0);
  const timersRef = useRef<ReturnType<typeof setInterval>[]>([]);

  // 清理所有定时器
  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach(clearInterval);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!enabled) {
      clearAllTimers();
      setLightFlicker(false);
      setScreenShake(false);
      setCatWalking(false);
      setInkSplats([]);
      return;
    }

    // 灯光闪烁 - 每15秒
    const flickerTimer = setInterval(() => {
      setLightFlicker(true);
      setTimeout(() => setLightFlicker(false), 800);
    }, 15000);

    // 画面微晃 - 每20秒
    const shakeTimer = setInterval(() => {
      setScreenShake(true);
      setTimeout(() => setScreenShake(false), 2000);
    }, 20000);

    // 猫遮挡 - 每25秒
    const catTimer = setInterval(() => {
      setCatWalking(true);
      setTimeout(() => setCatWalking(false), 2500);
    }, 25000);

    // 墨渍 - 每30秒
    const inkTimer = setInterval(() => {
      const newInk: InkSplat = {
        id: ++inkIdCounter.current,
        x: 15 + Math.random() * 70, // 15%-85% 的范围
        y: 15 + Math.random() * 70,
        size: 40 + Math.random() * 30,
        rotation: Math.random() * 360,
      };
      setInkSplats(prev => [...prev, newInk]);
    }, 30000);

    timersRef.current = [flickerTimer, shakeTimer, catTimer, inkTimer];

    return clearAllTimers;
  }, [enabled, clearAllTimers]);

  // 点击墨渍擦除
  const handleInkClick = useCallback((inkId: number) => {
    setInkSplats(prev => prev.filter(ink => ink.id !== inkId));
    onInkClick?.();
  }, [onInkClick]);

  if (!enabled) return null;

  return (
    <>
      {/* 蜡烛摇曳 - 持续效果，画面边缘光影 */}
      <motion.div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(62,39,35,0.15) 100%)',
        }}
        animate={{ opacity: [0.8, 1, 0.85, 0.95, 0.9] }}
        transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse' }}
      />

      {/* 灯光闪烁 */}
      <AnimatePresence>
        {lightFlicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, repeat: 3, repeatType: 'reverse' }}
            className="absolute inset-0 bg-black pointer-events-none z-20"
          />
        )}
      </AnimatePresence>

      {/* 画面微晃 - 直接在画布区域显示震动效果 */}
      {screenShake && (
        <motion.div
          className="absolute inset-0 pointer-events-none z-10"
          animate={{
            x: [0, 3, -2, -3, 2, 0],
            y: [0, -2, 3, -1, 2, 0],
          }}
          transition={{ duration: 0.3, repeat: Infinity }}
        />
      )}

      {/* 猫遮挡 - 猫从左走到右 */}
      <AnimatePresence>
        {catWalking && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: 'linear' }}
            className="absolute top-1/2 -translate-y-1/2 z-30 pointer-events-none"
            style={{ width: '30%' }}
          >
            <div className="relative">
              {/* 猫的剪影 */}
              <svg viewBox="0 0 120 80" className="w-full opacity-90 drop-shadow-lg">
                <g fill="#3E2723">
                  {/* 身体 */}
                  <ellipse cx="60" cy="55" rx="35" ry="20" />
                  {/* 头 */}
                  <circle cx="30" cy="40" r="16" />
                  {/* 左耳 */}
                  <polygon points="20,28 15,12 28,25" />
                  {/* 右耳 */}
                  <polygon points="35,25 40,12 45,28" />
                  {/* 尾巴 */}
                  <path d="M95,50 Q115,30 110,15" fill="none" stroke="#3E2723" strokeWidth="5" strokeLinecap="round" />
                  {/* 前腿 */}
                  <rect x="38" y="65" width="6" height="15" rx="3" />
                  <rect x="50" y="65" width="6" height="15" rx="3" />
                  {/* 后腿 */}
                  <rect x="70" y="65" width="6" height="15" rx="3" />
                  <rect x="82" y="65" width="6" height="15" rx="3" />
                  {/* 眼睛 */}
                  <circle cx="25" cy="38" r="3" fill="#FFD54F" />
                  <circle cx="35" cy="38" r="3" fill="#FFD54F" />
                  <circle cx="25" cy="38" r="1.5" fill="#3E2723" />
                  <circle cx="35" cy="38" r="1.5" fill="#3E2723" />
                </g>
              </svg>
              {/* 走路动画的腿部运动通过CSS处理 */}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 墨渍 - 需要点击擦除 */}
      <AnimatePresence>
        {inkSplats.map(ink => (
          <motion.div
            key={ink.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.85 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 12 }}
            className="absolute z-30 cursor-pointer"
            style={{
              left: `${ink.x}%`,
              top: `${ink.y}%`,
              transform: `translate(-50%, -50%) rotate(${ink.rotation}deg)`,
            }}
            onClick={() => handleInkClick(ink.id)}
          >
            <svg
              width={ink.size}
              height={ink.size}
              viewBox="0 0 100 100"
              className="drop-shadow-md"
            >
              <g fill="#1a1a2e" opacity="0.9">
                <circle cx="50" cy="50" r="30" />
                <circle cx="35" cy="35" r="12" />
                <circle cx="68" cy="40" r="10" />
                <circle cx="42" cy="68" r="14" />
                <circle cx="65" cy="62" r="8" />
                <ellipse cx="25" cy="55" rx="8" ry="6" />
                <ellipse cx="70" cy="75" rx="6" ry="8" />
              </g>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-parchment/60 text-xs font-ui">点击擦除</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* 全局蜡烛摇曳 - 使用 Framer Motion 替代 CSS keyframes */}
    </>
  );
}

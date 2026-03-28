'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HomePage() {
  const router = useRouter();
  const [showGate, setShowGate] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);

  useEffect(() => {
    // 模拟加载进度
    const progressInterval = setInterval(() => {
      setLoadProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    // 启动页展示 2.5 秒后自动进入博物馆大厅
    const timer = setTimeout(() => {
      setShowGate(false);
      setTimeout(() => {
        router.push('/museum');
      }, 800);
    }, 2500);

    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, [router]);

  return (
    <main className="min-h-screen bg-parchment flex items-center justify-center overflow-hidden relative">
      {/* 背景装饰图案 */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%233E2723' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <AnimatePresence>
        {showGate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.8 }}
            className="text-center relative z-10 px-4"
          >
            {/* 博物馆大门图标容器 */}
            <motion.div
              initial={{ scale: 0.8, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8, type: "spring", stiffness: 100 }}
              className="relative inline-block mb-8"
            >
              {/* 光晕效果 */}
              <div className="absolute inset-0 bg-gold-leaf/20 blur-3xl rounded-full scale-150" />
              
              {/* 主图标 */}
              <div className="relative text-8xl md:text-9xl filter drop-shadow-2xl">
                🏛️
              </div>

              {/* 装饰性小图标 */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -top-4 -right-4 text-2xl"
              >
                ✨
              </motion.div>
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear", delay: 1 }}
                className="absolute -bottom-2 -left-2 text-xl"
              >
                ⭐
              </motion.div>
            </motion.div>

            {/* 主标题 */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="font-display text-4xl md:text-6xl text-ink-brown mb-3 tracking-tight"
            >
              中世纪猫画博物馆
            </motion.h1>

            {/* 副标题 */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="font-body text-lg md:text-xl text-ink-light mb-2 font-medium"
            >
              如果世界只有猫
            </motion.p>

            {/* 英文标题 */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              className="font-ui text-sm text-ink-light/70 mb-12 uppercase tracking-widest"
            >
              Cat Art Detective
            </motion.p>

            {/* 加载进度条 */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.6 }}
              className="w-64 mx-auto mb-4"
            >
              <div className="h-1 bg-parchment-dark rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(loadProgress, 100)}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-gradient-to-r from-gold-leaf to-ink-brown"
                />
              </div>
              <p className="text-xs text-ink-light mt-2 font-ui">
                {loadProgress >= 100 ? '准备就绪' : '正在加载博物馆...'}
              </p>
            </motion.div>

            {/* 加载指示器 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.3, duration: 0.6 }}
              className="flex justify-center gap-3"
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0.8, opacity: 0.5, y: 0 }}
                  animate={{ 
                    scale: [0.8, 1.2, 0.8],
                    opacity: [0.5, 1, 0.5],
                    y: [0, -8, 0]
                  }}
                  transition={{
                    delay: 1.5 + i * 0.15,
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="w-3 h-3 bg-gold-leaf rounded-full shadow-gold"
                />
              ))}
            </motion.div>

            {/* 装饰性分隔线 */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 1.8, duration: 1.2, ease: "easeOut" }}
              className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-center gap-4"
            >
              <div className="w-16 h-px bg-gradient-to-r from-transparent to-gold-leaf/50" />
              <div className="w-2 h-2 bg-gold-leaf rotate-45" />
              <div className="w-16 h-px bg-gradient-to-l from-transparent to-gold-leaf/50" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 开始按钮（加载完成后显示） */}
      <AnimatePresence>
        {loadProgress >= 100 && !showGate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2"
          >
            <p className="text-ink-light text-sm font-ui">
              即将进入博物馆...
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

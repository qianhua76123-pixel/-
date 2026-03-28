'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

// 12 个场景数据
const scenes = [
  { id: 1, name: '凯尔经猫', icon: '🐱', era: '9 世纪', color: 'from-amber-100 to-amber-200' },
  { id: 2, name: '猫鼠大战', icon: '🐭', era: '13 世纪', color: 'from-orange-100 to-orange-200' },
  { id: 3, name: '演奏猫', icon: '🎵', era: '14 世纪', color: 'from-yellow-100 to-yellow-200' },
  { id: 4, name: '恶魔猫', icon: '😈', era: '15 世纪', color: 'from-red-100 to-red-200' },
  { id: 5, name: '站立猫', icon: '🧍', era: '12 世纪', color: 'from-green-100 to-green-200' },
  { id: 6, name: '贵族猫', icon: '👑', era: '14 世纪', color: 'from-purple-100 to-purple-200' },
  { id: 7, name: '狩猎猫', icon: '🏹', era: '13 世纪', color: 'from-blue-100 to-blue-200' },
  { id: 8, name: '花园猫', icon: '🌸', era: '15 世纪', color: 'from-pink-100 to-pink-200' },
  { id: 9, name: '教堂猫', icon: '⛪', era: '12 世纪', color: 'from-indigo-100 to-indigo-200' },
  { id: 10, name: '城堡猫', icon: '🏰', era: '14 世纪', color: 'from-slate-100 to-slate-200' },
  { id: 11, name: '市集猫', icon: '🏪', era: '15 世纪', color: 'from-teal-100 to-teal-200' },
  { id: 12, name: '森林猫', icon: '🌲', era: '13 世纪', color: 'from-emerald-100 to-emerald-200' },
];

export default function MuseumHall() {
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | null>(null);
  const [hoveredScene, setHoveredScene] = useState<number | null>(null);

  const handleStartGame = useCallback((level: 1 | 2) => {
    setSelectedLevel(level);
    setTimeout(() => {
      router.push(`/game/${level}`);
    }, 300);
  }, [router]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-parchment to-parchment-dark overflow-hidden">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 bg-parchment/95 backdrop-blur-sm border-b-2 border-ink-brown/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <motion.div 
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="text-3xl filter drop-shadow-md">🏛️</div>
              <div>
                <h1 className="font-display text-xl text-ink-brown font-bold">猫猫博物馆</h1>
                <p className="font-ui text-xs text-ink-light -mt-0.5">Cat Art Detective</p>
              </div>
            </motion.div>

            {/* 右侧导航 */}
            <motion.nav 
              className="flex items-center gap-2 md:gap-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <NavButton icon="📖" label="图鉴" href="/collection" />
              <NavButton icon="🏆" label="排行" href="/leaderboard" />
              <NavButton icon="⚙️" label="设置" href="#" />
            </motion.nav>
          </div>
        </div>
      </header>

      {/* 主要内容区 */}
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
        {/* 场景选择区 */}
        <section className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-6 bg-gold-leaf rounded-full" />
              <h2 className="font-display text-2xl text-ink-brown font-bold">选择展厅</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-gold-leaf/50 to-transparent ml-4" />
            </div>
          </motion.div>

          {/* 横向滚动场景卡片 */}
          <div className="relative">
            <div className="flex gap-3 md:gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
              {scenes.map((scene, index) => (
                <motion.div
                  key={scene.id}
                  initial={{ opacity: 0, y: 30, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: index * 0.05, type: "spring", stiffness: 100 }}
                  onHoverStart={() => setHoveredScene(scene.id)}
                  onHoverEnd={() => setHoveredScene(null)}
                  className="flex-shrink-0 w-28 md:w-32 h-40 md:h-44 snap-start"
                >
                  <div
                    className={`relative w-full h-full rounded-xl bg-gradient-to-br ${scene.color} 
                              shadow-card border-2 border-ink-brown/10 p-3 md:p-4 
                              flex flex-col items-center justify-center gap-2 md:gap-3
                              hover:border-gold-leaf hover:shadow-gold hover:scale-105 
                              transition-all duration-300 cursor-pointer group`}
                    onClick={() => handleStartGame(1)}
                  >
                    {/* 场景图标 */}
                    <motion.div
                      animate={{ 
                        scale: hoveredScene === scene.id ? [1, 1.2, 1] : 1,
                        rotate: hoveredScene === scene.id ? [0, -10, 10, 0] : 0
                      }}
                      transition={{ duration: 0.4 }}
                      className="text-4xl md:text-5xl filter drop-shadow-md"
                    >
                      {scene.icon}
                    </motion.div>

                    {/* 场景信息 */}
                    <div className="text-center">
                      <div className="font-display text-sm md:text-base text-ink-brown font-bold">
                        {scene.name}
                      </div>
                      <div className="font-ui text-xs text-ink-light mt-0.5">
                        {scene.era}
                      </div>
                    </div>

                    {/* 状态标识 */}
                    <div className="absolute top-2 right-2 text-xs">
                      <span className="inline-flex items-center gap-1 text-forest font-ui text-xs">
                        ✓
                      </span>
                    </div>

                    {/* 光晕效果 */}
                    {hoveredScene === scene.id && (
                      <div className="absolute inset-0 bg-gold-leaf/10 rounded-xl pointer-events-none" />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* 滚动提示 */}
            <div className="flex items-center justify-center gap-2 mt-4 text-ink-light text-sm">
              <motion.span
                animate={{ x: [0, -5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ←
              </motion.span>
              <span className="font-ui">左右滑动选择展厅</span>
              <motion.span
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              >
                →
              </motion.span>
            </div>
          </div>
        </section>

        {/* 关卡选择区 */}
        <section className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-6 bg-gold-leaf rounded-full" />
              <h2 className="font-display text-2xl text-ink-brown font-bold">选择难度</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-gold-leaf/50 to-transparent ml-4" />
            </div>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {/* 第一关按钮 */}
            <motion.button
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleStartGame(1)}
              className="relative group w-full py-6 px-6 bg-gradient-to-br from-ink-brown to-ink-light 
                       text-parchment rounded-2xl shadow-card 
                       border-2 border-gold-leaf/50 hover:border-gold-leaf
                       hover:shadow-gold transition-all duration-300 overflow-hidden"
            >
              {/* 背景装饰 */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              </div>

              <div className="relative flex items-center justify-between">
                <div className="text-left">
                  <div className="font-display text-2xl md:text-3xl font-bold mb-1">
                    开始鉴定
                  </div>
                  <div className="font-ui text-sm opacity-80 mb-2">
                    新手鉴定师 · 第一关
                  </div>
                  <div className="flex items-center gap-3 text-xs opacity-70">
                    <span className="flex items-center gap-1">
                      <span className="text-gold-leaf">♥</span> 5 次机会
                    </span>
                    <span className="flex items-center gap-1">
                      <span>⏱️</span> 60 秒/幅
                    </span>
                    <span className="flex items-center gap-1">
                      <span>🎯</span> 95% 通关率
                    </span>
                  </div>
                </div>
                <div className="text-5xl filter drop-shadow-lg">
                  🐱
                </div>
              </div>
            </motion.button>

            {/* 第二关按钮（锁定） */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative w-full py-6 px-6 bg-gradient-to-br from-ink-light/30 to-ink-light/20 
                       text-ink-light/60 rounded-2xl shadow-inner border-2 border-ink-light/20 
                       cursor-not-allowed overflow-hidden"
            >
              <div className="relative flex items-center justify-between">
                <div className="text-left">
                  <div className="font-display text-2xl md:text-3xl font-bold mb-1">
                    首席鉴定
                  </div>
                  <div className="font-ui text-sm mb-2">
                    首席鉴定师 · 第二关
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1">
                      <span className="text-gold-leaf/50">♥</span> 1 次机会
                    </span>
                    <span className="flex items-center gap-1">
                      <span>⏱️</span> 15 秒/幅
                    </span>
                    <span className="flex items-center gap-1">
                      <span>🔥</span> 0.1% 通关率
                    </span>
                  </div>
                </div>
                <div className="text-5xl opacity-50">
                  🔒
                </div>
              </div>

              {/* 锁定遮罩 */}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-brown/10 to-transparent" />
              <div className="absolute bottom-3 right-4 font-ui text-xs">
                通过第一关后解锁
              </div>
            </motion.div>
          </div>
        </section>

        {/* 提示信息 */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center py-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-parchment-dark/50 rounded-full border border-ink-brown/10">
            <span className="text-lg">💡</span>
            <span className="font-ui text-sm text-ink-light">
              找出赝品中的破绽，让假画中的猫逃跑！
            </span>
          </div>
        </motion.section>
      </div>

      {/* 底部装饰 */}
      <div className="fixed bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold-leaf/30 to-transparent" />
    </main>
  );
}

// 导航按钮组件
interface NavButtonProps {
  icon: string;
  label: string;
  href: string;
}

function NavButton({ icon, label, href }: NavButtonProps) {
  return (
    <a
      href={href}
      className="flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1.5 md:py-2 
                 rounded-lg hover:bg-parchment-dark/50 transition-colors group"
    >
      <span className="text-lg md:text-xl filter group-hover:scale-110 transition-transform">
        {icon}
      </span>
      <span className="font-ui text-xs md:text-sm text-ink-light hidden md:inline">
        {label}
      </span>
    </a>
  );
}

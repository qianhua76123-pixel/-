'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/stores/useGameStore';
import MedievalFrame from '@/components/ui/MedievalFrame';
import { AudioController } from '@/lib/audio';

export default function ResultPage() {
  const router = useRouter();
  const { score, lives, mistakes, currentLevel, currentSceneIndex, resetGame } = useGameStore();
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const isVictory = lives > 0;
  const clearedScenes = currentSceneIndex + 1;
  const maxScore = useMemo(() => {
    // 估算最高分
    return clearedScenes * 3 * 100 * 2.5; // 3 个差异×100 分×2.5 难度系数
  }, [clearedScenes]);
  const scoreRate = Math.round((score / maxScore) * 100);

  // 播放结算音乐
  useEffect(() => {
    AudioController.playBGM('result');
  }, []);

  // 生成分享文案
  const getShareText = useCallback(() => {
    if (isVictory) {
      return `我在猫猫博物馆鉴定出了 ${clearedScenes}/12 只假猫！得分：${score.toLocaleString()}。你能看出这只猫是真是假吗？`;
    } else {
      return `我在猫猫博物馆第二关失败了...差一点就成功了！你能帮我报仇吗？`;
    }
  }, [isVictory, clearedScenes, score]);

  const handleShare = useCallback(async () => {
    try {
      if (typeof window !== 'undefined' && (window as any).Capacitor) {
        const { Share } = await import('@capacitor/share');
        await Share.share({
          title: '如果世界只有猫 - 中世纪猫画博物馆',
          text: getShareText(),
          url: window.location.origin,
        });
      } else {
        const shareUrl = window.location.origin + '/share/' + Date.now();
        await navigator.clipboard.writeText(`${getShareText()}\n${shareUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (error) {
      console.error('分享失败:', error);
    }
  }, [getShareText]);

  const handleRestart = useCallback(() => {
    resetGame();
    router.push(`/game/${currentLevel || 1}`);
  }, [resetGame, router, currentLevel]);

  const handleBackToHall = useCallback(() => {
    resetGame();
    router.push('/museum');
  }, [resetGame, router]);

  // 评级
  const getRating = () => {
    if (scoreRate >= 90) return { grade: 'S', label: '完美鉴定师', color: 'text-gold-leaf' };
    if (scoreRate >= 80) return { grade: 'A', label: '优秀', color: 'text-forest' };
    if (scoreRate >= 70) return { grade: 'B', label: '良好', color: 'text-indigo' };
    if (scoreRate >= 60) return { grade: 'C', label: '合格', color: 'text-ink-brown' };
    if (scoreRate >= 40) return { grade: 'D', label: '需要努力', color: 'text-vermilion' };
    return { grade: 'E', label: '再接再厉', color: 'text-ink-light' };
  };

  const rating = getRating();

  return (
    <main className="min-h-screen bg-gradient-to-b from-parchment to-parchment-dark flex items-center justify-center p-4 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="max-w-md w-full"
      >
        {/* 结果标题 */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 500 }}
            className="text-7xl mb-4"
          >
            {isVictory ? '🎉' : '😿'}
          </motion.div>
          
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="font-display text-3xl md:text-4xl text-ink-brown font-bold mb-2"
          >
            {isVictory ? '鉴定成功！' : '鉴定失败'}
          </motion.h1>
          
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="font-body text-ink-light"
          >
            {isVictory 
              ? '你成功找出了所有赝品！' 
              : '差一点就成功了，再来一次吧！'}
          </motion.p>
        </div>

        {/* 评级徽章 */}
        {isVictory && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6, type: 'spring' }}
            className="mb-6"
          >
            <div className="relative w-32 h-32 mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-gold-leaf to-gold-leaf/50 rounded-full blur-xl opacity-50" />
              <div className="relative w-32 h-32 bg-gradient-to-br from-gold-leaf to-ink-brown rounded-full 
                            flex items-center justify-center border-4 border-parchment shadow-gold">
                <div className="text-center">
                  <div className={`text-5xl font-display font-bold ${rating.color}`}>
                    {rating.grade}
                  </div>
                  <div className="text-xs font-ui text-parchment mt-1">
                    {rating.label}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* 成绩展示 */}
        <MedievalFrame variant="wood" size="md" className="mb-6">
          <div className="p-6 space-y-4">
            {/* 得分 */}
            <div className="flex justify-between items-center pb-3 border-b border-ink-brown/10">
              <span className="flex items-center gap-2 font-body text-ink-light">
                <span>🏆</span>
                得分
              </span>
              <span className="font-display text-3xl text-gold-leaf font-bold">
                {score.toLocaleString()}
              </span>
            </div>

            {/* 通过场景 */}
            <div className="flex justify-between items-center pb-3 border-b border-ink-brown/10">
              <span className="flex items-center gap-2 font-body text-ink-light">
                <span>✅</span>
                通过场景
              </span>
              <span className="font-display text-2xl text-ink-brown font-bold">
                {clearedScenes}<span className="text-lg text-ink-light">/12</span>
              </span>
            </div>

            {/* 错误次数 */}
            <div className="flex justify-between items-center pb-3 border-b border-ink-brown/10">
              <span className="flex items-center gap-2 font-body text-ink-light">
                <span>❌</span>
                错误次数
              </span>
              <span className={`font-display text-2xl font-bold ${
                mistakes === 0 ? 'text-forest' : mistakes < 3 ? 'text-warning' : 'text-vermilion'
              }`}>
                {mistakes}
              </span>
            </div>

            {/* 剩余生命 */}
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2 font-body text-ink-light">
                <span>♥</span>
                剩余生命
              </span>
              <div className="flex gap-1">
                {Array.from({ length: currentLevel === 1 ? 5 : 1 }).map((_, index) => (
                  <span
                    key={index}
                    className={`text-xl ${
                      index < lives ? 'text-vermilion' : 'text-parchment-dark/30'
                    }`}
                  >
                    ♥
                  </span>
                ))}
              </div>
            </div>
          </div>
        </MedievalFrame>

        {/* 馆长台词 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gradient-to-br from-parchment-dark/50 to-parchment-dark/30 
                   p-4 rounded-xl mb-6 border-2 border-ink-brown/10"
        >
          <div className="flex items-start gap-3">
            <motion.div
              animate={{ rotate: isVictory ? [0, -10, 10, 0] : 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="text-4xl"
            >
              🐱
            </motion.div>
            <div>
              <p className="font-display text-sm text-ink-brown font-bold mb-1">
                馆长说：
              </p>
              <p className="font-body text-ink-light text-sm italic leading-relaxed">
                {isVictory 
                  ? '"不错嘛人类...不过第一关谁都能过。"' 
                  : '"哼...就这？连一只假猫都认不出来？"'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* 操作按钮 */}
        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRestart}
            className="w-full py-4 bg-gradient-to-br from-ink-brown to-ink-light 
                     text-parchment rounded-xl font-display text-xl font-bold 
                     border-2 border-gold-leaf shadow-card hover:shadow-gold 
                     transition-all duration-300"
          >
            🔄 再来一次
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowShareModal(true)}
            className="w-full py-4 bg-gradient-to-br from-gold-leaf to-gold-leaf/80 
                     text-ink-brown rounded-xl font-display text-xl font-bold 
                     border-2 border-ink-brown/20 shadow-gold hover:shadow-gold/50 
                     transition-all duration-300"
          >
            📤 分享挑战
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleBackToHall}
            className="w-full py-3 text-ink-light hover:text-ink-brown 
                     transition-colors font-body text-sm"
          >
            🏠 返回大厅
          </motion.button>
        </div>
      </motion.div>

      {/* 分享弹窗 */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-parchment to-parchment-dark 
                       p-6 md:p-8 rounded-2xl max-w-sm w-full shadow-2xl 
                       border-2 border-gold-leaf/50"
            >
              <div className="text-center mb-6">
                <div className="text-5xl mb-3">📤</div>
                <h3 className="font-display text-2xl text-ink-brown font-bold mb-1">
                  分享你的成绩
                </h3>
                <p className="font-body text-ink-light text-sm">
                  挑战好友，看谁能获得更高分数！
                </p>
              </div>

              {/* 分享文案预览 */}
              <div className="bg-parchment-dark/50 p-4 rounded-xl mb-6">
                <p className="font-ui text-xs text-ink-light mb-2">分享文案：</p>
                <p className="font-display text-ink-brown text-sm italic leading-relaxed">
                  {getShareText()}
                </p>
              </div>

              {/* 分享按钮 */}
              <div className="space-y-3">
                <button
                  onClick={handleShare}
                  className="w-full py-3 bg-gradient-to-br from-green-500 to-green-600 
                           text-white rounded-lg font-display font-bold 
                           shadow-lg hover:shadow-xl transition-all 
                           flex items-center justify-center gap-2"
                >
                  <span className="text-xl">💬</span>
                  分享到微信
                </button>
                
                <button
                  onClick={handleShare}
                  className="w-full py-3 border-2 border-ink-brown/30 rounded-lg 
                           font-display text-ink-brown hover:bg-parchment-dark/50 
                           transition-all flex items-center justify-center gap-2"
                >
                  <span className="text-xl">🔗</span>
                  {copied ? '已复制链接' : '复制链接'}
                </button>
                
                <button
                  onClick={() => setShowShareModal(false)}
                  className="w-full py-2 text-ink-light hover:text-ink-brown 
                           transition-colors font-body text-sm"
                >
                  取消
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

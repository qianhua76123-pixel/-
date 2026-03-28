'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, type Difference } from '@/stores/useGameStore';
import HealthBar from '@/components/ui/HealthBar';
import Timer from '@/components/ui/Timer';
import JudgePanel from '@/components/ui/JudgePanel';
import MedievalFrame from '@/components/ui/MedievalFrame';
import GameCanvas from '@/components/game/GameCanvas';
import CatEscapeAnimation from '@/components/game/CatEscapeAnimation';
import GameVideo from '@/components/game/GameVideo';
import DistractionLayer from '@/components/game/DistractionLayer';
import { LevelManager } from '@/game-engine/LevelManager';
import { DifferenceDetector } from '@/game-engine/DifferenceDetector';
import { ScoreCalculator } from '@/game-engine/ScoreCalculator';
import { AudioController } from '@/lib/audio';
import {
  trackSceneStart,
  trackDifferenceFound,
  trackSceneComplete,
  trackAdRequested,
  trackAdViewed,
} from '@/lib/analytics';

/** 激励短视频：环境变量优先，否则使用 public/videos/reward.mp4 */
const REWARD_VIDEO_SRC =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_REWARD_VIDEO_URL?.trim()) ||
  '/videos/reward.mp4';

export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const canvasRef = useRef<HTMLDivElement>(null);

  const {
    currentLevel,
    currentSceneIndex,
    lives,
    score,
    timeRemaining,
    currentScene,
    currentDifferences,
    foundDifferences,
    phase,
    startGame,
    startScene,
    updateScore,
    loseLife,
    findDifference,
    resetTimer,
    tickTimer,
    setPhase,
    nextScene,
  } = useGameStore();

  const [showHint, setShowHint] = useState(false);
  const [clickFeedback, setClickFeedback] = useState<{ x: number; y: number; type: 'correct' | 'wrong' } | null>(null);
  const [combo, setCombo] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [sceneStartTime, setSceneStartTime] = useState(0);
  const [showCatEscape, setShowCatEscape] = useState(false);
  const [currentForgeryId, setCurrentForgeryId] = useState<number | null>(null);
  const [showDifferenceMarkers, setShowDifferenceMarkers] = useState(false);
  const [showRewardVideo, setShowRewardVideo] = useState(false);
  const [rewardVideoError, setRewardVideoError] = useState(false);
  const [hintHighlights, setHintHighlights] = useState<string[]>([]); // 已揭示的差异ID
  const [hintLevel, setHintLevel] = useState(0); // 渐进提示等级: 0=无, 1=文字, 2=区域高亮
  const rewardAdStartRef = useRef<number | null>(null);

  // 初始化游戏
  useEffect(() => {
    const level = parseInt(params.levelId as string) as 1 | 2;
    if (!isNaN(level) && (level === 1 || level === 2)) {
      startGame(level);
      AudioController.playBGM(level === 1 ? 'game_level1' : 'game_level2');
    }
  }, [params.levelId, startGame]);

  // 开始场景
  useEffect(() => {
    if (currentLevel && currentSceneIndex === 0 && !currentScene) {
      loadScene(currentLevel, 0);
    }
  }, [currentLevel, currentSceneIndex, currentScene]);

  // 加载场景
  const loadScene = useCallback((level: 1 | 2, sceneIndex: number) => {
    const scene = LevelManager.getScene(level, sceneIndex);
    if (!scene) {
      console.error('场景加载失败');
      return;
    }

    const forgeryData = LevelManager.selectForgeryForScene(level, sceneIndex);
    if (!forgeryData) {
      console.error('赝品数据加载失败');
      return;
    }

    setCurrentForgeryId(forgeryData.forgeryId);
    startScene(scene, forgeryData.differences);
    resetTimer(LevelManager.getTimePerScene(level));
    setSceneStartTime(Date.now());
    setCombo(0);
    setHintHighlights([]);
    setHintLevel(0);
    setShowDifferenceMarkers(false);

    trackSceneStart(level, scene.scene_id);
    
    setTimeout(() => {
      AudioController.playSFX('button_click');
    }, 500);
  }, [startScene, resetTimer]);

  // 计时器
  useEffect(() => {
    if (phase === 'intro' || phase === 'result' || phase === 'cat_escape') return;

    const interval = setInterval(() => {
      tickTimer();
    }, 100);

    return () => clearInterval(interval);
  }, [phase, tickTimer]);

  // 超时处理
  useEffect(() => {
    if (timeRemaining <= 0 && phase !== 'result' && phase !== 'cat_escape') {
      handleTimeout();
    }
  }, [timeRemaining, lives, currentLevel, phase]);

  const handleTimeout = useCallback(() => {
    loseLife();
    AudioController.playSFX('timer_warning');
    
    if (lives > 1) {
      resetTimer(currentLevel === 1 ? 60000 : 15000);
    } else {
      setPhase('result');
      setTimeout(() => {
        router.push('/game/result');
      }, 1000);
    }
  }, [lives, currentLevel, loseLife, resetTimer, setPhase, router]);

  // 处理点击画作
  const handleCanvasClick = useCallback((x: number, y: number) => {
    if (phase !== 'finding_differences' || !currentDifferences) return;

    const clickPos = { x, y };
    const result = DifferenceDetector.detect(clickPos, currentDifferences, foundDifferences);

    if (result.found && result.difference) {
      // 找到差异
      findDifference(result.difference.id);
      
      const scoreResult = ScoreCalculator.calculateDifferenceScore({
        baseScore: 100,
        timeRemaining,
        maxTime: currentLevel === 1 ? 60000 : 15000,
        combo,
        difficulty: result.difference.difficulty,
        isFirstTry: true,
        noMistakes: true,
      });
      
      updateScore(scoreResult.totalScore);
      AudioController.playSFX('correct');
      AudioController.playComboSound(combo + 1);
      
      trackDifferenceFound(currentScene?.scene_id || 0, result.difference.id, Date.now() - sceneStartTime);
      
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        setClickFeedback({ 
          x: x * rect.width, 
          y: y * rect.height, 
          type: 'correct' 
        });
      }

      setCombo(c => c + 1);
      setLastClickTime(Date.now());

      const newFoundCount = foundDifferences.length + 1;
      if (newFoundCount >= currentDifferences.length) {
        setTimeout(() => {
          setPhase('cat_escape');
          setShowCatEscape(true);
          AudioController.playSFX('cat_escape');
          
          trackSceneComplete(
            currentLevel || 1,
            currentScene?.scene_id || 0,
            Date.now() - sceneStartTime,
            0
          );
          
          const clearScore = ScoreCalculator.calculateSceneClearScore(
            newFoundCount,
            timeRemaining,
            currentLevel === 1 ? 60000 : 15000,
            0,
            5
          );
          updateScore(clearScore);
          
          setTimeout(() => {
            setShowCatEscape(false);
            nextScene();
            
            if (currentSceneIndex < 11) {
              setTimeout(() => {
                loadScene(currentLevel!, currentSceneIndex + 1);
              }, 500);
            } else {
              setPhase('result');
              router.push('/game/result');
            }
          }, 3000);
        }, 500);
      }
    } else {
      loseLife();
      AudioController.playSFX('wrong');
      setCombo(0);
      
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        setClickFeedback({ 
          x: x * rect.width, 
          y: y * rect.height, 
          type: 'wrong' 
        });
      }

      if (lives <= 1) {
        setTimeout(() => {
          setPhase('result');
          router.push('/game/result');
        }, 1000);
      }
    }

    setTimeout(() => setClickFeedback(null), 800);
  }, [phase, currentDifferences, foundDifferences, timeRemaining, currentLevel, currentScene, combo, lives, sceneStartTime, findDifference, updateScore, loseLife, setPhase, nextScene, router, loadScene]);

  // 处理判断
  const handleJudgeReal = useCallback(() => {
    loseLife();
    AudioController.playSFX('wrong');
    setClickFeedback({ x: 200, y: 300, type: 'wrong' });
    setTimeout(() => setClickFeedback(null), 800);

    if (lives <= 1) {
      setPhase('result');
      router.push('/game/result');
    }
  }, [lives, loseLife, setPhase, router]);

  const handleJudgeFake = useCallback(() => {
    setPhase('finding_differences');
    updateScore(50);
    AudioController.playSFX('judge_correct');
  }, [setPhase, updateScore]);

  // 显示提示 - 渐进式：第一次文字提示，第二次区域高亮
  const handleShowHint = useCallback(() => {
    setShowHint(true);
    AudioController.playSFX('hint');
  }, []);

  // 提示奖励回调 - 观看广告后触发
  const applyHintReward = useCallback(() => {
    if (!currentDifferences) return;
    const unfound = currentDifferences.filter(d => !foundDifferences.includes(d.id));
    if (unfound.length === 0) return;

    const nextHint = hintLevel + 1;
    setHintLevel(nextHint);

    if (nextHint >= 2) {
      // 第二次+: 高亮差异区域
      const ids = unfound.map(d => d.id);
      setHintHighlights(prev => Array.from(new Set([...prev, ...ids])));
      setShowDifferenceMarkers(true);
    }
    // 第一次: 只显示文字提示（已在弹窗中显示）
    setShowDifferenceMarkers(true);
  }, [currentDifferences, foundDifferences, hintLevel]);

  if (!currentLevel || !currentScene) {
    return (
      <div className="min-h-screen bg-parchment flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="text-6xl mb-4">🏛️</div>
          <p className="font-body text-ink-light">正在加载游戏...</p>
          <div className="w-48 h-1 bg-parchment-dark rounded-full mt-4 mx-auto overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 2 }}
              className="h-full bg-gradient-to-r from-gold-leaf to-ink-brown"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-parchment to-parchment-dark overflow-hidden">
      {/* HUD - 顶部信息栏 */}
      <header className="sticky top-0 z-50 bg-parchment/95 backdrop-blur-sm border-b-2 border-ink-brown/10 shadow-lg">
        <div className="max-w-5xl mx-auto px-3 md:px-4 py-2 md:py-3">
          <div className="flex items-center justify-between gap-2 md:gap-4">
            {/* 生命值 */}
            <div className="flex items-center gap-2">
              <span className="text-ink-brown/60 text-lg">♥</span>
              <HealthBar lives={lives} maxLives={currentLevel === 1 ? 5 : 1} />
            </div>

            {/* 计时器 */}
            <Timer timeRemaining={timeRemaining} warningThreshold={5000} />

            {/* 进度和得分 */}
            <div className="flex items-center gap-3 md:gap-4">
              <div className="text-right">
                <div className="font-ui text-xs text-ink-light">场景</div>
                <div className="font-display text-lg text-ink-brown font-bold">
                  #{currentSceneIndex + 1}/{LevelManager.getTotalScenes(currentLevel)}
                </div>
              </div>
              <div className="hidden md:block w-px h-8 bg-ink-brown/10" />
              <div className="text-right">
                <div className="font-ui text-xs text-ink-light">得分</div>
                <div className="font-display text-lg text-gold-leaf font-bold">
                  {score.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 游戏区域 */}
      <section className="py-4 md:py-6 px-3 md:px-4">
        <div className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {/* 场景介绍 */}
            {phase === 'intro' && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                className="text-center py-8 md:py-12"
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-6xl mb-4"
                >
                  {currentScene.name.split(' ')[0] === '凯尔经' ? '🐱' : '🎨'}
                </motion.div>
                
                <h2 className="font-display text-2xl md:text-3xl text-ink-brown font-bold mb-3">
                  {currentScene.name}
                </h2>
                
                <p className="font-body text-ink-light max-w-md mx-auto mb-6 leading-relaxed">
                  {currentScene.intro_text}
                </p>

                <div className="flex items-center justify-center gap-4 text-sm text-ink-light mb-6">
                  <span className="flex items-center gap-1">
                    <span>⏱️</span>
                    {Math.floor(LevelManager.getTimePerScene(currentLevel) / 1000)}秒
                  </span>
                  <span className="flex items-center gap-1">
                    <span>🎯</span>
                    {currentDifferences?.length || 0}个差异
                  </span>
                </div>
                
                <motion.button
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPhase('judging')}
                  className="px-10 py-4 bg-gradient-to-br from-ink-brown to-ink-light 
                           text-parchment rounded-xl font-display text-xl font-bold 
                           border-2 border-gold-leaf shadow-card hover:shadow-gold 
                           transition-all duration-300"
                >
                  开始鉴定
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 画作展示 */}
          {(phase === 'judging' || phase === 'finding_differences') && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex justify-center mb-6"
            >
              <MedievalFrame size="lg" variant="gold" label={currentScene.name} showAge>
                <div ref={canvasRef} className="w-full h-full bg-canvas relative overflow-hidden">
                  {/* 游戏画布 */}
                  <GameCanvas
                    width={500}
                    height={667}
                    paintingUrl={undefined}
                    onClick={phase === 'finding_differences' ? handleCanvasClick : undefined}
                  />

                  {/* 判断阶段遮罩 */}
                  {phase === 'judging' && (
                    <div className="absolute inset-0 bg-parchment/95 flex items-center justify-center backdrop-blur-sm">
                      <div className="text-center p-6">
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.3 }}
                          className="text-7xl mb-4"
                        >
                          🔍
                        </motion.div>
                        <p className="font-display text-xl text-ink-brown font-bold mb-2">
                          这幅画是真品还是赝品？
                        </p>
                        <p className="font-body text-ink-light text-sm">
                          请仔细观察后判断
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 点击反馈 */}
                  <AnimatePresence>
                    {clickFeedback && (
                      <motion.div
                        initial={{ scale: 0, opacity: 1 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className={`absolute w-16 h-16 rounded-full border-4 flex items-center justify-center text-2xl font-bold
                                  ${clickFeedback.type === 'correct' 
                                    ? 'border-forest bg-forest/20 text-forest' 
                                    : 'border-vermilion bg-vermilion/20 text-vermilion'}`}
                        style={{
                          left: clickFeedback.x - 32,
                          top: clickFeedback.y - 32,
                        }}
                      >
                        {clickFeedback.type === 'correct' ? '✓' : '✗'}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* 差异进度 */}
                  {phase === 'finding_differences' && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="absolute top-3 right-3 bg-parchment/95 px-4 py-2 rounded-lg 
                               border-2 border-gold-leaf/50 shadow-card"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm text-ink-brown font-bold">
                          差异：{foundDifferences.length}/{currentDifferences.length}
                        </span>
                        <div className="flex gap-1">
                          {currentDifferences.map((_, index) => (
                            <div
                              key={index}
                              className={`w-2 h-2 rounded-full ${
                                index < foundDifferences.length
                                  ? 'bg-forest'
                                  : 'bg-parchment-dark'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* 差异区域高亮提示 */}
                  {phase === 'finding_differences' && hintHighlights.length > 0 && currentDifferences && (
                    <>
                      {currentDifferences
                        .filter(d => hintHighlights.includes(d.id) && !foundDifferences.includes(d.id))
                        .map(diff => {
                          const cx = (diff.region.center_x ?? diff.region.x ?? 0.5) * 100;
                          const cy = (diff.region.center_y ?? diff.region.y ?? 0.5) * 100;
                          const r = (diff.region.radius ?? 0.05) * 100;
                          return (
                            <motion.div
                              key={`hint-${diff.id}`}
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                              className="absolute rounded-full border-2 border-gold-leaf/80 pointer-events-none"
                              style={{
                                left: `${cx - r}%`,
                                top: `${cy - r}%`,
                                width: `${r * 2}%`,
                                height: `${r * 2}%`,
                                boxShadow: '0 0 12px rgba(255,213,79,0.5)',
                              }}
                            />
                          );
                        })}
                    </>
                  )}

                  {/* 第二关干扰效果层 */}
                  <DistractionLayer
                    enabled={currentLevel === 2 && phase === 'finding_differences'}
                  />

                  {/* 连击显示 */}
                  {combo > 1 && phase === 'finding_differences' && (
                    <motion.div
                      initial={{ scale: 0, y: -20 }}
                      animate={{ scale: 1, y: 0 }}
                      className="absolute top-3 left-3 bg-gradient-to-r from-gold-leaf to-gold-leaf/80 
                               px-4 py-2 rounded-lg shadow-gold"
                    >
                      <span className="font-display text-sm text-ink-brown font-bold">
                        🔥 连击 x{combo}
                      </span>
                    </motion.div>
                  )}
                </div>
              </MedievalFrame>
            </motion.div>
          )}

          {/* 判断面板 */}
          {phase === 'judging' && (
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <JudgePanel
                onJudgeReal={handleJudgeReal}
                onJudgeFake={handleJudgeFake}
              />
            </motion.div>
          )}

          {/* 提示按钮 */}
          {phase === 'finding_differences' && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-center mt-4"
            >
              <button
                onClick={handleShowHint}
                className="inline-flex items-center gap-2 px-6 py-3 
                         bg-parchment-dark/50 hover:bg-parchment-dark 
                         text-ink-light hover:text-ink-brown 
                         rounded-lg border-2 border-ink-brown/20 
                         transition-all duration-300 font-ui text-sm"
              >
                <span className="text-lg">💡</span>
                <span>提示（观看广告获取）</span>
              </button>
            </motion.div>
          )}
        </div>
      </section>

      {/* 提示弹窗 */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowHint(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-parchment to-parchment-dark p-6 md:p-8 
                       rounded-2xl max-w-sm w-full shadow-2xl border-2 border-gold-leaf/50"
            >
              <div className="text-center mb-4">
                <div className="text-5xl mb-3">💡</div>
                <h3 className="font-display text-2xl text-ink-brown font-bold mb-1">
                  需要提示吗？
                </h3>
                <p className="font-body text-ink-light text-sm">
                  观看一段短视频即可获得本幅画的提示！
                </p>
              </div>

              {showDifferenceMarkers && currentDifferences && foundDifferences.length < currentDifferences.length && (
                <div className="bg-parchment-dark/50 p-4 rounded-lg mb-6">
                  <p className="font-ui text-xs text-ink-light mb-2">未找到的差异：</p>
                  <ul className="space-y-1">
                    {currentDifferences
                      .filter(d => !foundDifferences.includes(d.id))
                      .map((diff, index) => (
                        <li key={diff.id} className="font-body text-sm text-ink-brown flex items-start gap-2">
                          <span className="text-gold-leaf mt-0.5">•</span>
                          <span>{diff.hint_text}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowHint(false)}
                  className="flex-1 py-3 border-2 border-ink-brown/30 rounded-lg 
                           font-display text-ink-light hover:bg-parchment-dark/50 
                           transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    trackAdRequested('hint');
                    setRewardVideoError(false);
                    rewardAdStartRef.current = null;
                    setShowHint(false);
                    setShowRewardVideo(true);
                  }}
                  className="flex-1 py-3 bg-gradient-to-br from-gold-leaf to-gold-leaf/80 
                           text-ink-brown rounded-lg font-display font-bold 
                           shadow-gold hover:shadow-gold/50 transition-all"
                >
                  观看广告
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 激励视频全屏层（HTML5 内嵌；正式 IAA 可换 SDK） */}
      <AnimatePresence>
        {showRewardVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 p-4"
          >
            <div className="w-full max-w-lg rounded-xl border-2 border-gold-leaf/40 bg-parchment p-4 shadow-2xl">
              <p className="font-display text-center text-ink-brown mb-2">
                观看完整视频以获取提示
              </p>
              {rewardVideoError ? (
                <p className="font-body text-sm text-vermilion text-center py-8">
                  视频加载失败。请将 mp4 放到{' '}
                  <code className="text-xs bg-parchment-dark px-1 rounded">public/videos/reward.mp4</code>
                  ，或设置环境变量{' '}
                  <code className="text-xs bg-parchment-dark px-1 rounded">NEXT_PUBLIC_REWARD_VIDEO_URL</code>
                  。
                </p>
              ) : (
                <GameVideo
                  src={REWARD_VIDEO_SRC}
                  className="w-full max-h-[55vh] rounded-lg bg-black"
                  autoPlay
                  muted
                  playsInline
                  controls
                  onPlay={() => {
                    if (rewardAdStartRef.current == null) {
                      rewardAdStartRef.current = Date.now();
                    }
                  }}
                  onEnded={() => {
                    const start = rewardAdStartRef.current;
                    trackAdViewed('hint', start ? Date.now() - start : 0);
                    rewardAdStartRef.current = null;
                    applyHintReward();
                    setShowRewardVideo(false);
                    setShowHint(true);
                  }}
                  onError={() => setRewardVideoError(true)}
                />
              )}
              <p className="font-ui text-xs text-ink-light text-center mt-2">
                若无法自动播放，请点击播放器上的播放按钮；移动端需保持内嵌播放（playsInline）。
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowRewardVideo(false);
                  setShowHint(true);
                }}
                className="mt-4 w-full py-2 font-ui text-sm text-ink-light hover:text-ink-brown"
              >
                关闭
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 猫逃跑动画 */}
      {showCatEscape && currentScene && (
        <CatEscapeAnimation
          animationType="jump"
          catName={currentScene.name}
          onComplete={() => setShowCatEscape(false)}
        />
      )}
    </main>
  );
}

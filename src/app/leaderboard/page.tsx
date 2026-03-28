'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { getLeaderboard } from '@/lib/supabase';

interface LeaderboardEntry {
  nickname: string;
  avatar_url: string | null;
  best_score: number;
  best_level: number;
  total_games: number;
  region: string | null;
}

// 模拟排行榜数据（后端未接通时使用）
const mockLeaderboard: LeaderboardEntry[] = [
  { nickname: '猫猫鉴定大师', avatar_url: null, best_score: 12800, best_level: 2, total_games: 45, region: '北京' },
  { nickname: '中世纪侦探', avatar_url: null, best_score: 11200, best_level: 2, total_games: 38, region: '上海' },
  { nickname: '画作收藏家', avatar_url: null, best_score: 10500, best_level: 2, total_games: 52, region: '广州' },
  { nickname: '凯尔经守护者', avatar_url: null, best_score: 9800, best_level: 1, total_games: 23, region: '深圳' },
  { nickname: '猫的仆人', avatar_url: null, best_score: 9200, best_level: 1, total_games: 67, region: '杭州' },
  { nickname: '博物馆馆长', avatar_url: null, best_score: 8600, best_level: 1, total_games: 31, region: '成都' },
  { nickname: '艺术历史学家', avatar_url: null, best_score: 8100, best_level: 1, total_games: 19, region: '南京' },
  { nickname: '寻猫小队长', avatar_url: null, best_score: 7500, best_level: 1, total_games: 28, region: '武汉' },
  { nickname: '赝品终结者', avatar_url: null, best_score: 7000, best_level: 1, total_games: 42, region: '西安' },
  { nickname: '新手鉴定师', avatar_url: null, best_score: 6200, best_level: 1, total_games: 15, region: '重庆' },
];

const rankMedals = ['🥇', '🥈', '🥉'];

type Tab = 'global' | 'regional';

export default function LeaderboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('global');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(mockLeaderboard);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchLeaderboard() {
      setLoading(true);
      try {
        const { data } = await getLeaderboard(50);
        if (data && data.length > 0) {
          setLeaderboard(data as LeaderboardEntry[]);
        }
        // 如果无数据则保持模拟数据
      } catch {
        // 保持模拟数据
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-parchment to-parchment-dark">
      {/* 顶部栏 */}
      <header className="sticky top-0 z-50 bg-parchment/95 backdrop-blur-sm border-b-2 border-ink-brown/10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => router.push('/museum')}
            className="flex items-center gap-2 font-ui text-sm text-ink-light hover:text-ink-brown transition-colors"
          >
            <span>←</span>
            <span>返回大厅</span>
          </button>
          <h1 className="font-display text-xl text-ink-brown font-bold">鉴定师排行榜</h1>
          <div className="w-16" /> {/* 占位 */}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Tab 切换 */}
        <div className="flex bg-parchment-dark/30 rounded-xl p-1 mb-6 border border-ink-brown/10">
          {([
            { key: 'global' as Tab, label: '全服排行', icon: '🌍' },
            { key: 'regional' as Tab, label: '地区排行', icon: '📍' },
          ]).map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-ui text-sm transition-all
                ${activeTab === tab.key
                  ? 'bg-parchment text-ink-brown shadow-card font-bold'
                  : 'text-ink-light hover:text-ink-brown'
                }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* 前三名 */}
        {leaderboard.length >= 3 && (
          <div className="flex items-end justify-center gap-3 mb-8">
            {/* 第二名 */}
            <TopRankCard entry={leaderboard[1]} rank={2} />
            {/* 第一名 */}
            <TopRankCard entry={leaderboard[0]} rank={1} />
            {/* 第三名 */}
            <TopRankCard entry={leaderboard[2]} rank={3} />
          </div>
        )}

        {/* 排行列表 */}
        <div className="space-y-2">
          {leaderboard.slice(3).map((entry, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className="flex items-center gap-3 bg-parchment/80 rounded-xl px-4 py-3
                       border border-ink-brown/5 hover:border-gold-leaf/30 transition-all"
            >
              {/* 排名 */}
              <div className="w-8 text-center font-display text-lg text-ink-light font-bold">
                {index + 4}
              </div>

              {/* 头像 */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-parchment-dark to-parchment
                            flex items-center justify-center border-2 border-ink-brown/10 text-lg">
                🐱
              </div>

              {/* 信息 */}
              <div className="flex-1 min-w-0">
                <div className="font-display text-sm text-ink-brown font-bold truncate">
                  {entry.nickname}
                </div>
                <div className="font-ui text-xs text-ink-light flex items-center gap-2">
                  {entry.region && <span>{entry.region}</span>}
                  <span>·</span>
                  <span>{entry.total_games} 场</span>
                </div>
              </div>

              {/* 分数 */}
              <div className="text-right">
                <div className="font-display text-lg text-gold-leaf font-bold">
                  {entry.best_score.toLocaleString()}
                </div>
                <div className="font-ui text-xs text-ink-light">
                  {entry.best_level === 2 ? '首席鉴定师' : '新手鉴定师'}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {loading && (
          <div className="text-center py-8">
            <div className="text-4xl mb-2 animate-pulse">🏆</div>
            <p className="font-ui text-sm text-ink-light">加载排行榜...</p>
          </div>
        )}

        {/* 底部提示 */}
        <div className="text-center py-8">
          <p className="font-ui text-xs text-ink-light/60">
            排行榜每小时更新一次
          </p>
        </div>
      </div>
    </main>
  );
}

function TopRankCard({ entry, rank }: { entry: LeaderboardEntry; rank: 1 | 2 | 3 }) {
  const isFirst = rank === 1;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.1 }}
      className={`flex flex-col items-center ${isFirst ? 'order-2' : rank === 2 ? 'order-1' : 'order-3'}`}
    >
      <div className={`relative ${isFirst ? 'w-24 md:w-28' : 'w-20 md:w-24'}`}>
        {/* 奖牌 */}
        <div className="text-center text-3xl mb-2">{rankMedals[rank - 1]}</div>

        {/* 头像卡片 */}
        <div className={`aspect-square rounded-xl flex items-center justify-center text-4xl
          ${isFirst
            ? 'bg-gradient-to-br from-gold-leaf/30 to-gold-leaf/10 border-2 border-gold-leaf shadow-gold'
            : rank === 2
            ? 'bg-gradient-to-br from-slate-200 to-slate-100 border-2 border-slate-300'
            : 'bg-gradient-to-br from-amber-200/50 to-amber-100/50 border-2 border-amber-300/50'
          }`}
        >
          🐱
        </div>

        {/* 名字和分数 */}
        <div className="text-center mt-2">
          <div className="font-display text-xs md:text-sm text-ink-brown font-bold truncate px-1">
            {entry.nickname}
          </div>
          <div className={`font-display text-sm md:text-base font-bold ${isFirst ? 'text-gold-leaf' : 'text-ink-light'}`}>
            {entry.best_score.toLocaleString()}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

// 全部 12 只猫的图鉴数据（与 scenes.json 保持一致）
const allCats = [
  {
    id: 'kells_cat',
    name: '凯尔经猫',
    era: '9 世纪',
    icon: '🐱',
    origin: '爱尔兰·凯尔经',
    personality: '古老而神秘，喜欢躲在凯尔特结纹中。',
    escapeStyle: '化为凯尔特结纹后解体飞散',
    trivia: '凯尔经中的猫实际上反映了当时修道院日常——猫是珍贵的灭鼠伙伴。',
    color: 'from-amber-100 to-amber-200',
  },
  {
    id: 'mouse_chaser',
    name: '猫鼠大战猫',
    era: '13 世纪',
    icon: '🐭',
    origin: '英格兰·玛丽女王诗篇',
    personality: '永远在追老鼠，精力旺盛。',
    escapeStyle: '追着老鼠一起跑出画框',
    trivia: '中世纪手稿中，猫鼠追逐常象征着善与恶的斗争。',
    color: 'from-orange-100 to-orange-200',
  },
  {
    id: 'musician_cat',
    name: '演奏猫',
    era: '14 世纪',
    icon: '🎵',
    origin: '法国·手抄本插图',
    personality: '艺术家气质，喜欢弹奏各种乐器。',
    escapeStyle: '抱着乐器跳下画框',
    trivia: '中世纪艺术中，演奏乐器的动物常用来讽刺人类的虚荣。',
    color: 'from-yellow-100 to-yellow-200',
  },
  {
    id: 'demon_cat',
    name: '恶魔猫',
    era: '15 世纪',
    icon: '😈',
    origin: '宗教手稿',
    personality: '外表恐怖但内心善良，是被误解的守护者。',
    escapeStyle: '阴影化后从画底部渗出',
    trivia: '中世纪教会将黑猫与巫术联系，但这幅画中的猫其实象征着守护。',
    color: 'from-red-100 to-red-200',
  },
  {
    id: 'standing_cat',
    name: '站立猫',
    era: '12 世纪',
    icon: '🧍',
    origin: '英格兰·罗切斯特大教堂',
    personality: '喜欢像人一样站立行走，总是彬彬有礼。',
    escapeStyle: '像人一样走出画框，挥手告别',
    trivia: '中世纪艺术家经常赋予动物人类特征，反映了当时的寓言传统。',
    color: 'from-green-100 to-green-200',
  },
  {
    id: 'noble_cat',
    name: '贵族猫',
    era: '14 世纪',
    icon: '👑',
    origin: '法国·贵族手稿',
    personality: '高傲优雅，自认为是猫中之王。',
    escapeStyle: '高傲地踱步走出，身后拖斗篷',
    trivia: '中世纪贵族非常喜欢将宠物猫拟人化，赋予它们高贵身份。',
    color: 'from-purple-100 to-purple-200',
  },
  {
    id: 'hunter_cat',
    name: '狩猎猫',
    era: '13 世纪',
    icon: '🏹',
    origin: '英格兰·狩猎手稿',
    personality: '敏捷的猎手，目光锐利。',
    escapeStyle: '像猎豹一样冲刺跑出',
    trivia: '中世纪的猫不仅抓老鼠，有些贵族甚至尝试训练猫参与狩猎。',
    color: 'from-blue-100 to-blue-200',
  },
  {
    id: 'garden_cat',
    name: '花园猫',
    era: '15 世纪',
    icon: '🌸',
    origin: '佛兰德·花卉手稿',
    personality: '温柔浪漫，喜欢在花丛中打盹。',
    escapeStyle: '化作花瓣飘散',
    trivia: '中世纪花园手稿中的猫通常象征着家庭的温馨和宁静。',
    color: 'from-pink-100 to-pink-200',
  },
  {
    id: 'church_cat',
    name: '教堂猫',
    era: '12 世纪',
    icon: '⛪',
    origin: '法国·教堂壁画',
    personality: '虔诚安静，守护着古老的教堂。',
    escapeStyle: '沿着彩色玻璃窗攀爬离开',
    trivia: '许多中世纪教堂都有固定的"教堂猫"来控制鼠害。',
    color: 'from-indigo-100 to-indigo-200',
  },
  {
    id: 'castle_cat',
    name: '城堡猫',
    era: '14 世纪',
    icon: '🏰',
    origin: '德国·城堡手稿',
    personality: '忠诚的守卫，夜晚在城墙上巡逻。',
    escapeStyle: '跳上城墙消失在塔楼后',
    trivia: '中世纪城堡中的猫是重要的"工作人员"，负责保护粮仓。',
    color: 'from-slate-100 to-slate-200',
  },
  {
    id: 'market_cat',
    name: '市集猫',
    era: '15 世纪',
    icon: '🏪',
    origin: '荷兰·市集画作',
    personality: '街头智慧，擅长在热闹市集中穿梭。',
    escapeStyle: '钻进市集的货箱中消失',
    trivia: '中世纪市集是猫最活跃的场所之一，商贩们靠猫保护货物。',
    color: 'from-teal-100 to-teal-200',
  },
  {
    id: 'forest_cat',
    name: '森林猫',
    era: '13 世纪',
    icon: '🌲',
    origin: '英格兰·自然手稿',
    personality: '野性十足，独立自由的灵魂。',
    escapeStyle: '跃入画中森林深处消失',
    trivia: '中世纪欧洲森林中生活着大量野猫，它们是家猫的近亲。',
    color: 'from-emerald-100 to-emerald-200',
  },
];

// 从 localStorage 读取已解锁的猫
function getUnlockedCats(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('cat_collection');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export default function CollectionPage() {
  const router = useRouter();
  const [unlockedCats, setUnlockedCats] = useState<string[]>([]);
  const [selectedCat, setSelectedCat] = useState<typeof allCats[0] | null>(null);

  useEffect(() => {
    setUnlockedCats(getUnlockedCats());
  }, []);

  const unlockedCount = unlockedCats.length;
  const totalCount = allCats.length;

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
          <h1 className="font-display text-xl text-ink-brown font-bold">猫咪图鉴</h1>
          <div className="font-ui text-sm text-ink-light">
            {unlockedCount}/{totalCount}
          </div>
        </div>
      </header>

      {/* 收集进度 */}
      <section className="max-w-5xl mx-auto px-4 py-6">
        <div className="bg-parchment-dark/30 rounded-xl p-4 mb-6 border border-ink-brown/10">
          <div className="flex items-center justify-between mb-2">
            <span className="font-display text-lg text-ink-brown font-bold">收集进度</span>
            <span className="font-ui text-sm text-gold-leaf font-bold">
              {unlockedCount === totalCount ? '全部收集!' : `${Math.round((unlockedCount / totalCount) * 100)}%`}
            </span>
          </div>
          <div className="w-full h-3 bg-parchment-dark rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(unlockedCount / totalCount) * 100}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-gold-leaf to-gold-leaf/80 rounded-full"
            />
          </div>
        </div>

        {/* 猫咪网格 */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 md:gap-4">
          {allCats.map((cat, index) => {
            const isUnlocked = unlockedCats.includes(cat.id);
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => isUnlocked && setSelectedCat(cat)}
                className={`relative aspect-square rounded-xl border-2 flex flex-col items-center justify-center gap-2 p-2 transition-all duration-300
                  ${isUnlocked
                    ? `bg-gradient-to-br ${cat.color} border-gold-leaf/50 cursor-pointer hover:border-gold-leaf hover:shadow-gold hover:scale-105`
                    : 'bg-parchment-dark/40 border-ink-brown/10 cursor-not-allowed'
                  }`}
              >
                <div className={`text-3xl md:text-4xl ${isUnlocked ? '' : 'grayscale opacity-30'}`}>
                  {isUnlocked ? cat.icon : '?'}
                </div>
                <div className={`font-display text-xs text-center leading-tight ${isUnlocked ? 'text-ink-brown' : 'text-ink-light/40'}`}>
                  {isUnlocked ? cat.name : '未解锁'}
                </div>
                {isUnlocked && (
                  <div className="absolute top-1 right-1">
                    <span className="text-forest text-xs">✓</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* 提示 */}
        {unlockedCount === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="text-5xl mb-4">🔍</div>
            <p className="font-display text-lg text-ink-brown mb-2">还没有收集到猫咪</p>
            <p className="font-body text-sm text-ink-light mb-6">
              完成关卡中的场景，让假画中的猫逃跑来收集它们!
            </p>
            <button
              onClick={() => router.push('/museum')}
              className="px-6 py-3 bg-gradient-to-br from-ink-brown to-ink-light text-parchment
                       rounded-xl font-display font-bold border-2 border-gold-leaf shadow-card
                       hover:shadow-gold transition-all"
            >
              开始鉴定
            </button>
          </motion.div>
        )}
      </section>

      {/* 猫咪详情弹窗 */}
      <AnimatePresence>
        {selectedCat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedCat(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-parchment to-parchment-dark p-6 md:p-8
                       rounded-2xl max-w-md w-full shadow-2xl border-2 border-gold-leaf/50"
            >
              {/* 猫咪头像 */}
              <div className="text-center mb-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, rotate: [0, -5, 5, 0] }}
                  transition={{ type: 'spring' }}
                  className="text-7xl mb-3"
                >
                  {selectedCat.icon}
                </motion.div>
                <h3 className="font-display text-2xl text-ink-brown font-bold">
                  {selectedCat.name}
                </h3>
                <p className="font-ui text-sm text-ink-light">
                  {selectedCat.origin} · {selectedCat.era}
                </p>
              </div>

              {/* 猫咪信息 */}
              <div className="space-y-3 mb-6">
                <div className="bg-parchment-dark/30 p-3 rounded-lg">
                  <div className="font-ui text-xs text-ink-light mb-1">性格</div>
                  <div className="font-body text-sm text-ink-brown">{selectedCat.personality}</div>
                </div>
                <div className="bg-parchment-dark/30 p-3 rounded-lg">
                  <div className="font-ui text-xs text-ink-light mb-1">逃跑方式</div>
                  <div className="font-body text-sm text-ink-brown">{selectedCat.escapeStyle}</div>
                </div>
                <div className="bg-gold-leaf/10 p-3 rounded-lg border border-gold-leaf/30">
                  <div className="font-ui text-xs text-gold-leaf mb-1">艺术史知识</div>
                  <div className="font-body text-sm text-ink-brown">{selectedCat.trivia}</div>
                </div>
              </div>

              <button
                onClick={() => setSelectedCat(null)}
                className="w-full py-3 bg-gradient-to-br from-ink-brown to-ink-light text-parchment
                         rounded-lg font-display font-bold border-2 border-gold-leaf/50
                         hover:shadow-gold transition-all"
              >
                关闭
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

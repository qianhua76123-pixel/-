-- ============================================================
-- 如果世界只有猫 - 数据库初始架构
-- 创建时间：2026-03-28
-- ============================================================

-- 启用必要的扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";

-- ============================================================
-- 1. 用户表
-- ============================================================
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id         UUID UNIQUE REFERENCES auth.users(id),
  nickname        TEXT DEFAULT '鉴定师' || floor(random()*9999)::TEXT,
  avatar_url      TEXT,
  region          TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  last_active_at  TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE users IS '用户表';
COMMENT ON COLUMN users.auth_id IS 'Supabase Auth 关联 ID';
COMMENT ON COLUMN users.nickname IS '用户昵称';
COMMENT ON COLUMN users.region IS '省份/城市（排行榜用）';

-- ============================================================
-- 2. 画作目录表（静态数据）
-- ============================================================
CREATE TABLE paintings (
  id              SERIAL PRIMARY KEY,
  scene_id        INT NOT NULL CHECK (scene_id BETWEEN 1 AND 12),
  name            TEXT NOT NULL,
  name_en         TEXT,
  era             TEXT,
  description     TEXT,
  original_url    TEXT NOT NULL,
  style_tags      TEXT[],
  trivia          JSONB
);

COMMENT ON TABLE paintings IS '画作目录表';
COMMENT ON COLUMN paintings.scene_id IS '对应 12 个场景';
COMMENT ON COLUMN paintings.trivia IS '趣味知识点';

-- ============================================================
-- 3. 赝品变体表
-- ============================================================
CREATE TABLE forgeries (
  id              SERIAL PRIMARY KEY,
  painting_id     INT REFERENCES paintings(id),
  level           INT NOT NULL CHECK (level IN (1, 2)),
  difficulty      INT NOT NULL CHECK (difficulty BETWEEN 1 AND 10),
  forgery_url     TEXT NOT NULL,
  differences     JSONB NOT NULL,
  escape_anim_id  TEXT,
  is_active       BOOLEAN DEFAULT true
);

COMMENT ON TABLE forgeries IS '赝品变体表';
COMMENT ON COLUMN forgeries.differences IS '差异区域数据';

-- ============================================================
-- 4. 游戏记录表
-- ============================================================
CREATE TABLE game_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id),
  level           INT NOT NULL,
  started_at      TIMESTAMPTZ DEFAULT now(),
  ended_at        TIMESTAMPTZ,
  status          TEXT DEFAULT 'playing' CHECK (status IN ('playing', 'completed', 'failed')),
  total_score     INT DEFAULT 0,
  scenes_cleared  INT DEFAULT 0,
  total_scenes    INT DEFAULT 12,
  mistakes        INT DEFAULT 0,
  time_spent_ms   INT,
  device_info     JSONB
);

COMMENT ON TABLE game_sessions IS '游戏记录表';

-- ============================================================
-- 5. 场景明细表
-- ============================================================
CREATE TABLE scene_results (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id      UUID REFERENCES game_sessions(id) ON DELETE CASCADE,
  forgery_id      INT REFERENCES forgeries(id),
  scene_order     INT NOT NULL,
  is_cleared      BOOLEAN DEFAULT false,
  time_spent_ms   INT,
  score           INT DEFAULT 0,
  found_diffs     TEXT[],
  missed_diffs    TEXT[],
  wrong_clicks    INT DEFAULT 0,
  used_hint       BOOLEAN DEFAULT false
);

COMMENT ON TABLE scene_results IS '场景明细表';

-- ============================================================
-- 6. 排行榜物化视图
-- ============================================================
CREATE MATERIALIZED VIEW leaderboard AS
SELECT
  u.id AS user_id,
  u.nickname,
  u.avatar_url,
  u.region,
  MAX(gs.total_score) AS best_score,
  COUNT(CASE WHEN gs.status = 'completed' AND gs.level = 2 THEN 1 END) AS level2_clears,
  AVG(gs.time_spent_ms) FILTER (WHERE gs.status = 'completed') AS avg_clear_time_ms,
  MAX(gs.ended_at) AS last_played
FROM users u
JOIN game_sessions gs ON gs.user_id = u.id
GROUP BY u.id, u.nickname, u.avatar_url, u.region
ORDER BY best_score DESC;

COMMENT ON MATERIALIZED VIEW leaderboard IS '排行榜物化视图';

-- 创建唯一索引以支持并发刷新
CREATE UNIQUE INDEX idx_leaderboard_user_id ON leaderboard(user_id);

-- ============================================================
-- 7. 分享记录表
-- ============================================================
CREATE TABLE shares (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id),
  session_id      UUID REFERENCES game_sessions(id),
  share_type      TEXT NOT NULL,
  share_channel   TEXT,
  share_url       TEXT,
  og_image_url    TEXT,
  clicks          INT DEFAULT 0,
  conversions     INT DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE shares IS '分享记录表';

-- ============================================================
-- 8. 每日挑战表
-- ============================================================
CREATE TABLE daily_challenges (
  id              SERIAL PRIMARY KEY,
  challenge_date  DATE UNIQUE NOT NULL DEFAULT CURRENT_DATE,
  forgery_ids     INT[] NOT NULL,
  bonus_rules     JSONB,
  created_at      TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE daily_challenges IS '每日挑战表';

-- ============================================================
-- 9. 猫图鉴收集表
-- ============================================================
CREATE TABLE cat_collection (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id),
  painting_id     INT REFERENCES paintings(id),
  unlocked_at     TIMESTAMPTZ DEFAULT now(),
  escape_viewed   BOOLEAN DEFAULT false,
  UNIQUE(user_id, painting_id)
);

COMMENT ON TABLE cat_collection IS '猫图鉴收集表';

-- ============================================================
-- 索引
-- ============================================================
CREATE INDEX idx_game_sessions_user ON game_sessions(user_id);
CREATE INDEX idx_game_sessions_level ON game_sessions(level, status);
CREATE INDEX idx_scene_results_session ON scene_results(session_id);
CREATE INDEX idx_shares_user ON shares(user_id);
CREATE INDEX idx_forgeries_level ON forgeries(level, is_active);
CREATE INDEX idx_daily_challenges_date ON daily_challenges(challenge_date);
CREATE INDEX idx_cat_collection_user ON cat_collection(user_id);
CREATE INDEX idx_paintings_scene_id ON paintings(scene_id);

-- ============================================================
-- 触发器：更新用户最后活跃时间
-- ============================================================
CREATE OR REPLACE FUNCTION update_user_last_active()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE users SET last_active_at = now() WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_user_active
AFTER INSERT ON game_sessions
FOR EACH ROW
EXECUTE FUNCTION update_user_last_active();

-- ============================================================
-- RLS（行级安全策略）
-- ============================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scene_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_collection ENABLE ROW LEVEL SECURITY;

-- 用户只能读写自己的数据
CREATE POLICY "users_own_data" ON users
  FOR ALL USING (auth_id = auth.uid());

CREATE POLICY "sessions_own_data" ON game_sessions
  FOR ALL USING (user_id = (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "collection_own_data" ON cat_collection
  FOR ALL USING (user_id = (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "shares_own_data" ON shares
  FOR ALL USING (user_id = (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "scene_results_own_data" ON scene_results
  FOR ALL USING (session_id IN (
    SELECT id FROM game_sessions WHERE user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
  ));

-- 画作和赝品数据所有人可读
CREATE POLICY "paintings_public_read" ON paintings
  FOR SELECT USING (true);

CREATE POLICY "forgeries_public_read" ON forgeries
  FOR SELECT USING (true);

-- 排行榜所有人可读
CREATE POLICY "leaderboard_public_read" ON leaderboard
  FOR SELECT USING (true);

-- ============================================================
-- 定时任务：每 5 分钟刷新排行榜
-- ============================================================
SELECT cron.schedule('refresh_leaderboard', '*/5 * * * *', 
  'REFRESH MATERIALIZED VIEW CONCURRENTLY leaderboard');

-- ============================================================
-- 初始数据：12 幅画作
-- ============================================================
INSERT INTO paintings (scene_id, name, name_en, era, description, style_tags) VALUES
(1, '凯尔经猫', 'Book of Kells Cat', '9 世纪', '来自爱尔兰国宝凯尔经的猫形象', ARRAY['celtic', 'manuscript', 'decorative']),
(2, '猫鼠大战', 'Cat and Mouse', '13 世纪', '出自玛丽女王诗篇的猫鼠追逐场景', ARRAY['medieval', 'manuscript', 'action']),
(3, '演奏猫', 'Musician Cat', '14 世纪', '法国手抄本中演奏乐器的猫', ARRAY['french', 'manuscript', 'music']),
(4, '恶魔猫', 'Demon Cat', '15 世纪', '宗教手稿中的恶魔猫形象', ARRAY['religious', 'manuscript', 'dark']),
(5, '站立猫', 'Standing Cat', '12 世纪', '罕见的拟人化站立猫插画', ARRAY['anthropomorphic', 'manuscript']),
(6, '贵族猫', 'Noble Cat', '14 世纪', '意大利贵族委托的猫肖像画', ARRAY['italian', 'portrait', 'noble']),
(7, '狩猎猫', 'Hunting Cat', '13 世纪', '狩猎手稿中的猫猎手', ARRAY['hunting', 'manuscript', 'action']),
(8, '花园猫', 'Garden Cat', '15 世纪', '草药书中的花园猫插画', ARRAY['botanical', 'manuscript', 'garden']),
(9, '教堂猫', 'Church Cat', '12 世纪', '教堂彩色玻璃设计图中的猫', ARRAY['religious', 'stained-glass']),
(10, '城堡猫', 'Castle Cat', '14 世纪', '城堡壁画中的猫生活场景', ARRAY['fresco', 'castle', 'daily-life']),
(11, '市集猫', 'Market Cat', '15 世纪', '市集场景手稿中的猫', ARRAY['market', 'manuscript', 'daily-life']),
(12, '森林猫', 'Forest Cat', '13 世纪', '狩猎图鉴中的野猫形象', ARRAY['wild', 'manuscript', 'nature']);

-- ============================================================
-- 完成提示
-- ============================================================
DO $$
BEGIN
  RAISE NOTICE '数据库架构创建成功！';
  RAISE NOTICE '已创建 9 张表 + 1 个物化视图';
  RAISE NOTICE '已插入 12 幅初始画作数据';
  RAISE NOTICE '已配置 RLS 行级安全策略';
  RAISE NOTICE '已设置排行榜定时刷新任务（每 5 分钟）';
END $$;

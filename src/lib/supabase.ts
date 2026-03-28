import { createClient } from '@supabase/supabase-js';

// 从环境变量读取 Supabase 配置
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase 环境变量未配置，部分功能将不可用');
}

// 使用占位 URL 避免 createClient 在构建时报错（实际请求会失败并被 catch）
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  },
);

/**
 * 匿名登录 - 用户首次访问时自动创建账号
 */
export async function signInAnonymously() {
  try {
    const { data, error } = await supabase.auth.signInAnonymously({
      options: {
        data: {
          game_started_at: new Date().toISOString(),
        },
      },
    });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('匿名登录失败:', error);
    return { data: null, error };
  }
}

/**
 * 获取当前用户
 */
export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return { user, error: null };
  } catch (error) {
    console.error('获取用户失败:', error);
    return { user: null, error };
  }
}

/**
 * 保存游戏记录
 */
export async function saveGameSession(sessionData: {
  level: number;
  total_score: number;
  scenes_cleared: number;
  total_scenes: number;
  mistakes: number;
  time_spent_ms: number;
  status: 'completed' | 'failed';
}) {
  try {
    const { user } = await getCurrentUser();
    if (!user) throw new Error('用户未登录');

    const { data, error } = await supabase
      .from('game_sessions')
      .insert({
        user_id: user.id,
        level: sessionData.level,
        total_score: sessionData.total_score,
        scenes_cleared: sessionData.scenes_cleared,
        total_scenes: sessionData.total_scenes,
        mistakes: sessionData.mistakes,
        time_spent_ms: sessionData.time_spent_ms,
        status: sessionData.status,
        ended_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('保存游戏记录失败:', error);
    return { data: null, error };
  }
}

/**
 * 保存场景结果
 */
export async function saveSceneResult(sceneData: {
  session_id: string;
  forgery_id: number;
  scene_order: number;
  is_cleared: boolean;
  time_spent_ms: number;
  score: number;
  found_diffs: string[];
  wrong_clicks: number;
}) {
  try {
    const { data, error } = await supabase
      .from('scene_results')
      .insert(sceneData)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('保存场景结果失败:', error);
    return { data: null, error };
  }
}

/**
 * 解锁猫咪图鉴
 */
export async function unlockCatCollection(user_id: string, painting_id: number) {
  try {
    const { data, error } = await supabase
      .from('cat_collection')
      .upsert({
        user_id,
        painting_id,
        unlocked_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('解锁猫咪失败:', error);
    return { data: null, error };
  }
}

/**
 * 创建分享记录
 */
export async function createShare(shareData: {
  user_id: string;
  session_id: string;
  share_type: 'challenge' | 'result' | 'collection';
  share_channel: 'wechat' | 'link' | 'poster';
  share_url?: string;
}) {
  try {
    const { data, error } = await supabase
      .from('shares')
      .insert(shareData)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('创建分享记录失败:', error);
    return { data: null, error };
  }
}

/**
 * 获取排行榜数据
 */
export async function getLeaderboard(limit = 100, region?: string) {
  try {
    let query = supabase
      .from('leaderboard')
      .select('*')
      .order('best_score', { ascending: false })
      .limit(limit);

    if (region) {
      query = query.eq('region', region);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('获取排行榜失败:', error);
    return { data: null, error };
  }
}

/**
 * 数据埋点工具
 * 
 * 用于追踪用户行为、游戏进度、变现和裂变数据
 */

interface AnalyticsEvent {
  // 漏斗事件
  app_launch: { source: 'direct' | 'share_link' | 'app_store' };
  tutorial_start: {};
  tutorial_complete: {};
  level_start: { level: 1 | 2 };
  scene_start: { level: number; scene_id: number };
  scene_complete: { level: number; scene_id: number; time_ms: number; mistakes: number };
  level_complete: { level: number; total_score: number; time_ms: number };
  level_fail: { level: number; scenes_cleared: number; fail_scene_id: number };

  // 核心行为
  painting_judge: { scene_id: number; judged_as: 'real' | 'fake'; is_correct: boolean };
  difference_found: { scene_id: number; diff_id: string; time_since_start_ms: number };
  difference_missed: { scene_id: number; click_x: number; click_y: number };
  cat_escape_played: { scene_id: number; animation_id: string };
  hint_used: { scene_id: number; source: 'ad' | 'free' };

  // 变现
  ad_requested: { placement: 'hint' | 'extra_life' | 'interstitial' };
  ad_viewed: { placement: string; duration_ms: number };
  ad_skipped: { placement: string };

  // 裂变
  share_initiated: { channel: 'wechat' | 'link' | 'poster' | 'other' };
  share_completed: { channel: string };
  share_link_clicked: { share_id: string };
  share_converted: { share_id: string };

  // 留存
  collection_viewed: {};
  leaderboard_viewed: {};
  return_visit: { days_since_last: number };
}

type EventName = keyof AnalyticsEvent;
type EventParams<T extends EventName> = AnalyticsEvent[T];

/**
 * 发送埋点事件
 * 
 * MVP 阶段先记录到控制台，后续接入正式分析工具
 */
export function trackEvent<T extends EventName>(
  eventName: T,
  params: EventParams<T>
) {
  const eventData = {
    event: eventName,
    params,
    timestamp: new Date().toISOString(),
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    url: typeof window !== 'undefined' ? window.location.href : '',
  };

  // MVP 阶段：输出到控制台
  console.log('[Analytics]', eventData);

  // TODO: 接入正式分析工具（如 PostHog, Mixpanel, Google Analytics 4）
  // 可以在这里添加 API 调用
}

/**
 * 页面浏览埋点
 */
export function trackPageView(pageName: string) {
  trackEvent('app_launch', { source: 'direct' });
  console.log('[Page View]', pageName);
}

/**
 * 游戏开始埋点
 */
export function trackGameStart(level: 1 | 2) {
  trackEvent('level_start', { level });
}

/**
 * 场景开始埋点
 */
export function trackSceneStart(level: number, sceneId: number) {
  trackEvent('scene_start', { level, scene_id: sceneId });
}

/**
 * 场景完成埋点
 */
export function trackSceneComplete(
  level: number,
  sceneId: number,
  timeMs: number,
  mistakes: number
) {
  trackEvent('scene_complete', { level, scene_id: sceneId, time_ms: timeMs, mistakes });
}

/**
 * 找到差异埋点
 */
export function trackDifferenceFound(
  sceneId: number,
  diffId: string,
  timeSinceStartMs: number
) {
  trackEvent('difference_found', { scene_id: sceneId, diff_id: diffId, time_since_start_ms: timeSinceStartMs });
}

/**
 * 分享埋点
 */
export function trackShareInitiated(channel: 'wechat' | 'link' | 'poster' | 'other') {
  trackEvent('share_initiated', { channel });
}

export function trackShareCompleted(channel: string) {
  trackEvent('share_completed', { channel });
}

/**
 * 广告埋点
 */
export function trackAdRequested(placement: 'hint' | 'extra_life' | 'interstitial') {
  trackEvent('ad_requested', { placement });
}

export function trackAdViewed(placement: string, durationMs: number) {
  trackEvent('ad_viewed', { placement, duration_ms: durationMs });
}

/**
 * 用户留存埋点
 */
export function trackReturnVisit(daysSinceLast: number) {
  trackEvent('return_visit', { days_since_last: daysSinceLast });
}

/**
 * 错误埋点
 */
export function trackError(
  errorType: string,
  errorMessage: string,
  context?: Record<string, any>
) {
  console.error('[Error Track]', {
    errorType,
    errorMessage,
    context,
    timestamp: new Date().toISOString(),
  });
}

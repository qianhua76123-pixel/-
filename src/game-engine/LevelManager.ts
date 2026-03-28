/**
 * 关卡管理器
 * 负责加载和管理关卡数据、场景切换
 */

import type { LevelConfig, Scene, Difference } from '@/stores/useGameStore';

export interface LevelData {
  level: 1 | 2;
  config: LevelConfig;
  differences: ForgeryDifferences[];
}

export interface ForgeryDifferences {
  forgery_id: number;
  painting_id: number;
  image_dimensions: { width: number; height: number };
  differences: Difference[];
}

class LevelManagerClass {
  private level1Data: LevelData | null = null;
  private level2Data: LevelData | null = null;

  /**
   * 初始化关卡数据
   */
  async initialize() {
    try {
      // 加载第一关数据
      const level1Scenes = await import('@/data/levels/level1/scenes.json');
      const level1Differences = await import('@/data/levels/level1/differences.json');
      
      this.level1Data = {
        level: 1,
        config: level1Scenes as LevelConfig,
        differences: level1Differences as ForgeryDifferences[],
      };

      // 加载第二关数据（如果存在）
      try {
        const level2Scenes = await import('@/data/levels/level2/scenes.json');
        const level2Differences = await import('@/data/levels/level2/differences.json');
        
        this.level2Data = {
          level: 2,
          config: level2Scenes as LevelConfig,
          differences: level2Differences as ForgeryDifferences[],
        };
      } catch (e) {
        console.log('第二关数据暂未加载，后续补充');
      }

      console.log('关卡数据加载完成');
    } catch (error) {
      console.error('关卡数据加载失败:', error);
      throw error;
    }
  }

  /**
   * 获取关卡配置
   */
  getLevelConfig(level: 1 | 2): LevelConfig | null {
    if (level === 1) return this.level1Data?.config || null;
    return this.level2Data?.config || null;
  }

  /**
   * 获取场景数据
   */
  getScene(level: 1 | 2, sceneIndex: number): Scene | null {
    const config = this.getLevelConfig(level);
    if (!config || !config.scenes[sceneIndex]) return null;
    return config.scenes[sceneIndex];
  }

  /**
   * 获取赝品的差异数据
   */
  getForgeryDifferences(level: 1 | 2, forgeryId: number): Difference[] | null {
    const levelData = level === 1 ? this.level1Data : this.level2Data;
    if (!levelData) return null;

    const forgeryData = levelData.differences.find(d => d.forgery_id === forgeryId);
    return forgeryData?.differences || null;
  }

  /**
   * 为场景选择赝品（从池中随机）
   */
  selectForgeryForScene(level: 1 | 2, sceneIndex: number): { forgeryId: number; differences: Difference[] } | null {
    const scene = this.getScene(level, sceneIndex);
    if (!scene) return null;

    // 从 forgery_pool 中随机选择一个
    const poolIndex = Math.floor(Math.random() * scene.forgery_pool.length);
    const forgeryId = scene.forgery_pool[poolIndex];

    const differences = this.getForgeryDifferences(level, forgeryId);
    if (!differences) return null;

    return { forgeryId, differences };
  }

  /**
   * 获取总场景数
   */
  getTotalScenes(level: 1 | 2): number {
    const config = this.getLevelConfig(level);
    return config?.scenes.length || 12;
  }

  /**
   * 获取关卡显示名称
   */
  getLevelDisplayName(level: 1 | 2): string {
    const config = this.getLevelConfig(level);
    return config?.display_name || (level === 1 ? '新手鉴定师' : '首席鉴定师');
  }

  /**
   * 获取每场景时间限制
   */
  getTimePerScene(level: 1 | 2): number {
    const config = this.getLevelConfig(level);
    return config?.time_per_scene_ms || (level === 1 ? 60000 : 15000);
  }

  /**
   * 获取初始生命值
   */
  getInitialLives(level: 1 | 2): number {
    const config = this.getLevelConfig(level);
    return config?.total_lives || (level === 1 ? 5 : 1);
  }

  /**
   * 检查是否有干扰效果
   */
  hasDistractions(level: 1 | 2): boolean {
    const config = this.getLevelConfig(level);
    return config?.distractions_enabled || false;
  }
}

// 单例模式
export const LevelManager = new LevelManagerClass();

// 自动初始化
if (typeof window !== 'undefined') {
  LevelManager.initialize().catch(console.error);
}

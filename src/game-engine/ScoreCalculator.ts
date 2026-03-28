/**
 * 得分计算器
 * 负责计算玩家得分（时间加成、连击、难度系数等）
 */

export interface ScoreParams {
  baseScore: number;        // 基础分（找到差异）
  timeRemaining: number;    // 剩余时间（毫秒）
  maxTime: number;         // 最大时间（毫秒）
  combo: number;           // 连击数
  difficulty: number;      // 难度等级（1-10）
  isFirstTry: boolean;     // 是否首次尝试
  noMistakes: boolean;     // 是否没有错误
}

export interface ScoreResult {
  totalScore: number;
  breakdown: {
    base: number;          // 基础分
    timeBonus: number;     // 时间加成
    comboBonus: number;    // 连击加成
    difficultyMultiplier: number;  // 难度系数
    perfectBonus: number;  // 完美加成
  };
}

class ScoreCalculatorClass {
  // 基础分配置
  private readonly BASE_SCORES = {
    difference: 100,       // 找到一个差异
    correctJudge: 50,      // 正确判断真伪
    sceneClear: 500,       // 完成一个场景
  };

  // 连击加成配置
  private readonly COMBO_MULTIPLIER = 0.1;  // 每个连击 +10%
  private readonly MAX_COMBO_BONUS = 0.5;   // 最多 +50%

  // 时间加成配置
  private readonly TIME_BONUS_RATIO = 0.3;  // 时间加成最多占 30%

  // 难度系数配置
  private readonly DIFFICULTY_MULTIPLIERS = {
    1: 0.8,
    2: 0.9,
    3: 1.0,
    4: 1.1,
    5: 1.2,
    6: 1.3,
    7: 1.5,
    8: 1.7,
    9: 2.0,
    10: 2.5,
  };

  /**
   * 计算找到差异的得分
   */
  calculateDifferenceScore(params: ScoreParams): ScoreResult {
    const { baseScore, timeRemaining, maxTime, combo, difficulty, isFirstTry, noMistakes } = params;

    // 基础分
    const base = baseScore || this.BASE_SCORES.difference;

    // 时间加成（剩余时间比例 * 基础分 * 30%）
    const timeRatio = Math.max(0, timeRemaining / maxTime);
    const timeBonus = Math.floor(base * this.TIME_BONUS_RATIO * timeRatio);

    // 连击加成
    const comboRatio = Math.min(combo * this.COMBO_MULTIPLIER, this.MAX_COMBO_BONUS);
    const comboBonus = Math.floor((base + timeBonus) * comboRatio);

    // 难度系数
    const diffMultiplier = this.DIFFICULTY_MULTIPLIERS[difficulty as keyof typeof this.DIFFICULTY_MULTIPLIERS] || 1.0;

    // 完美加成（首次尝试且无错误）
    let perfectBonus = 0;
    if (isFirstTry && noMistakes) {
      perfectBonus = Math.floor((base + timeBonus + comboBonus) * 0.2);
    }

    // 总分
    const subtotal = base + timeBonus + comboBonus;
    const total = Math.floor((subtotal + perfectBonus) * diffMultiplier);

    return {
      totalScore: total,
      breakdown: {
        base,
        timeBonus,
        comboBonus,
        difficultyMultiplier: diffMultiplier,
        perfectBonus,
      },
    };
  }

  /**
   * 计算场景完成得分
   */
  calculateSceneClearScore(
    differencesFound: number,
    timeRemaining: number,
    maxTime: number,
    mistakes: number,
    difficulty: number
  ): number {
    // 基础分：每个差异 100 分
    const baseScore = differencesFound * this.BASE_SCORES.difference;
    
    // 时间加成
    const timeRatio = Math.max(0, timeRemaining / maxTime);
    const timeBonus = Math.floor(baseScore * this.TIME_BONUS_RATIO * timeRatio);

    // 错误惩罚（每个错误 -50 分）
    const mistakePenalty = mistakes * 50;

    // 难度系数
    const diffMultiplier = this.DIFFICULTY_MULTIPLIERS[difficulty as keyof typeof this.DIFFICULTY_MULTIPLIERS] || 1.0;

    // 完成奖励
    const clearBonus = this.BASE_SCORES.sceneClear;

    const total = Math.floor((baseScore + timeBonus + clearBonus - mistakePenalty) * diffMultiplier);
    return Math.max(0, total); // 不低于 0
  }

  /**
   * 计算连击数
   */
  updateCombo(
    currentCombo: number,
    foundDifference: boolean,
    lastClickTime: number,
    currentTime: number
  ): number {
    const COMBO_TIMEOUT = 5000; // 5 秒内连续找到差异才算连击

    if (!foundDifference) {
      return 0;
    }

    if (currentTime - lastClickTime > COMBO_TIMEOUT) {
      return 1;
    }

    return currentCombo + 1;
  }

  /**
   * 获取难度描述
   */
  getDifficultyLabel(difficulty: number): string {
    if (difficulty <= 3) return '简单';
    if (difficulty <= 5) return '普通';
    if (difficulty <= 7) return '困难';
    if (difficulty <= 9) return '专家';
    return '大师';
  }

  /**
   * 格式化得分数值
   */
  formatScore(score: number): string {
    return score.toLocaleString('zh-CN');
  }

  /**
   * 根据得分获取评价
   */
  getScoreRating(score: number, maxPossibleScore: number): string {
    const ratio = score / maxPossibleScore;
    
    if (ratio >= 0.9) return 'S - 完美鉴定';
    if (ratio >= 0.8) return 'A - 优秀';
    if (ratio >= 0.7) return 'B - 良好';
    if (ratio >= 0.6) return 'C - 合格';
    if (ratio >= 0.4) return 'D - 需要努力';
    return 'E - 再接再厉';
  }
}

// 单例模式
export const ScoreCalculator = new ScoreCalculatorClass();

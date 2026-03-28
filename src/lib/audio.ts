/**
 * 音效管理系统（占位符版本）
 * 使用 Howler.js，当前使用控制台模拟
 */

export type SoundEffect =
  | 'correct'           // 找到差异
  | 'wrong'             // 点击错误
  | 'judge_correct'     // 判断正确
  | 'judge_wrong'       // 判断错误
  | 'cat_escape'        // 猫逃跑
  | 'timer_warning'     // 时间警告
  | 'button_click'      // 按钮点击
  | 'level_complete'    // 关卡完成
  | 'game_over'         // 游戏结束
  | 'hint'              // 提示

export type BGM =
  | 'museum'            // 博物馆大厅
  | 'game_level1'       // 第一关背景音乐
  | 'game_level2'       // 第二关背景音乐（更紧张）
  | 'result'            // 结算页面

interface AudioConfig {
  sfxVolume: number;    // 音效音量 (0-1)
  bgmVolume: number;    // 背景音乐音量 (0-1)
  muted: boolean;       // 是否静音
}

class AudioControllerClass {
  private config: AudioConfig = {
    sfxVolume: 0.8,
    bgmVolume: 0.5,
    muted: false,
  };

  private currentBGM: BGM | null = null;
  private bgmPlaying = false;

  /**
   * 初始化音频系统
   */
  async initialize() {
    console.log('[Audio] 音频系统初始化（占位符模式）');
    
    // TODO: 实际加载 Howler.js 音效
    // const Howl = (await import('howler')).Howl;
    
    // 预加载音效列表
    const sfxList: SoundEffect[] = [
      'correct', 'wrong', 'judge_correct', 'judge_wrong',
      'cat_escape', 'timer_warning', 'button_click',
      'level_complete', 'game_over', 'hint'
    ];

    console.log('[Audio] 预加载音效:', sfxList);
  }

  /**
   * 播放音效
   */
  playSFX(sound: SoundEffect) {
    if (this.config.muted) return;

    // 占位符：输出到控制台
    console.log(`[SFX] ${sound} (音量：${this.config.sfxVolume})`);

    // TODO: 实际播放音效
    // this.sfx[sound].volume(this.config.sfxVolume);
    // this.sfx[sound].play();
  }

  /**
   * 播放背景音乐
   */
  playBGM(music: BGM) {
    if (this.config.muted) return;

    if (this.currentBGM === music && this.bgmPlaying) {
      return; // 已经在播放
    }

    // 停止当前 BGM
    if (this.currentBGM) {
      this.stopBGM();
    }

    console.log(`[BGM] 开始播放：${music} (音量：${this.config.bgmVolume})`);
    
    this.currentBGM = music;
    this.bgmPlaying = true;

    // TODO: 实际播放 BGM
    // this.bgm[music].volume(this.config.bgmVolume);
    // this.bgm[music].loop(true);
    // this.bgm[music].play();
  }

  /**
   * 停止背景音乐
   */
  stopBGM() {
    if (!this.currentBGM) return;

    console.log(`[BGM] 停止播放：${this.currentBGM}`);
    
    // TODO: 实际停止 BGM
    // this.bgm[this.currentBGM].stop();
    
    this.currentBGM = null;
    this.bgmPlaying = false;
  }

  /**
   * 暂停背景音乐
   */
  pauseBGM() {
    if (!this.currentBGM) return;

    console.log(`[BGM] 暂停：${this.currentBGM}`);
    
    // TODO: 实际暂停 BGM
    // this.bgm[this.currentBGM].pause();
    
    this.bgmPlaying = false;
  }

  /**
   * 恢复背景音乐
   */
  resumeBGM() {
    if (!this.currentBGM || this.bgmPlaying) return;

    console.log(`[BGM] 恢复：${this.currentBGM}`);
    
    // TODO: 实际恢复 BGM
    // this.bgm[this.currentBGM].play();
    
    this.bgmPlaying = true;
  }

  /**
   * 设置音效音量
   */
  setSFXVolume(volume: number) {
    this.config.sfxVolume = Math.max(0, Math.min(1, volume));
    console.log(`[Audio] 音效音量：${Math.round(this.config.sfxVolume * 100)}%`);
  }

  /**
   * 设置背景音乐音量
   */
  setBGMVolume(volume: number) {
    this.config.bgmVolume = Math.max(0, Math.min(1, volume));
    console.log(`[Audio] BGM 音量：${Math.round(this.config.bgmVolume * 100)}%`);
  }

  /**
   * 静音/取消静音
   */
  setMuted(muted: boolean) {
    this.config.muted = muted;
    console.log(`[Audio] 静音：${muted ? '开启' : '关闭'}`);
  }

  /**
   * 获取当前配置
   */
  getConfig(): AudioConfig {
    return { ...this.config };
  }

  /**
   * 播放连击音效（音调递增）
   */
  playComboSound(combo: number) {
    if (combo <= 0 || combo > 10) return;

    // 根据连击数播放不同音高的音效
    const pitch = Math.min(combo, 5);
    console.log(`[SFX] 连击音阶：${pitch} (连击数：${combo})`);
    
    // TODO: 实际播放不同音高的音效
  }
}

// 单例模式
export const AudioController = new AudioControllerClass();

// 自动初始化
if (typeof window !== 'undefined') {
  AudioController.initialize().catch(console.error);
}

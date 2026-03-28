import { create } from 'zustand';

export interface Difference {
  id: string;
  type: 'color_change' | 'missing_element' | 'added_element' | 'position_shift' | 'size_change' | 'mirror_flip' | 'detail_change' | 'texture_change';
  difficulty: number;
  description: string;
  region: {
    shape: 'circle' | 'rect' | 'polygon';
    center_x?: number;
    center_y?: number;
    radius?: number;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
  };
  hint_text: string;
  visual_description: string;
}

export interface Scene {
  scene_id: number;
  name: string;
  painting_id: number;
  forgery_pool: number[];
  order: 'sequential' | 'random';
  intro_text: string;
  completion_reward: {
    cat_id: string;
    escape_animation: string;
    trivia: string;
  };
}

export interface LevelConfig {
  level: 1 | 2;
  display_name: string;
  total_lives: number;
  time_per_scene_ms: number;
  distractions_enabled: boolean;
  scenes: Scene[];
}

interface GameState {
  // 游戏状态
  currentLevel: 1 | 2 | null;
  currentSceneIndex: number;
  totalScenes: number;
  
  // 生命值和得分
  lives: number;
  score: number;
  mistakes: number;
  
  // 计时器
  timeRemaining: number;
  isPaused: boolean;
  
  // 当前场景状态
  currentScene: Scene | null;
  currentDifferences: Difference[];
  foundDifferences: string[]; // 已找到的差异 ID
  
  // 游戏阶段
  phase: 'intro' | 'judging' | 'finding_differences' | 'cat_escape' | 'result';
  
  // 动作
  startGame: (level: 1 | 2) => void;
  startScene: (scene: Scene, differences: Difference[]) => void;
  updateScore: (points: number) => void;
  loseLife: () => void;
  findDifference: (differenceId: string) => void;
  resetTimer: (timeMs: number) => void;
  tickTimer: () => void;
  setPhase: (phase: GameState['phase']) => void;
  nextScene: () => void;
  completeGame: () => void;
  resetGame: () => void;
}

const initialState = {
  currentLevel: null as 1 | 2 | null,
  currentSceneIndex: 0,
  totalScenes: 12,
  lives: 5,
  score: 0,
  mistakes: 0,
  timeRemaining: 60000,
  isPaused: false,
  currentScene: null,
  currentDifferences: [],
  foundDifferences: [],
  phase: 'intro' as GameState['phase'],
};

export const useGameStore = create<GameState>((set, get) => ({
  ...initialState,

  startGame: (level: 1 | 2) => {
    const config = level === 1 ? {
      lives: 5,
      time_per_scene_ms: 60000,
    } : {
      lives: 1,
      time_per_scene_ms: 15000,
    };

    set({
      currentLevel: level,
      currentSceneIndex: 0,
      lives: config.lives,
      score: 0,
      mistakes: 0,
      timeRemaining: config.time_per_scene_ms,
      phase: 'intro',
      foundDifferences: [],
    });
  },

  startScene: (scene: Scene, differences: Difference[]) => {
    set({
      currentScene: scene,
      currentDifferences: differences,
      foundDifferences: [],
      phase: 'judging',
      isPaused: false,
    });
  },

  updateScore: (points: number) => {
    set((state) => ({ score: state.score + points }));
  },

  loseLife: () => {
    set((state) => ({
      lives: state.lives - 1,
      mistakes: state.mistakes + 1,
    }));
  },

  findDifference: (differenceId: string) => {
    set((state) => ({
      foundDifferences: [...state.foundDifferences, differenceId],
    }));
  },

  resetTimer: (timeMs: number) => {
    set({ timeRemaining: timeMs, isPaused: false });
  },

  tickTimer: () => {
    set((state) => ({
      timeRemaining: Math.max(0, state.timeRemaining - 100),
    }));
  },

  setPhase: (phase: GameState['phase']) => {
    set({ phase });
  },

  nextScene: () => {
    const { currentSceneIndex } = get();
    if (currentSceneIndex < 11) {
      set({
        currentSceneIndex: currentSceneIndex + 1,
        foundDifferences: [],
        phase: 'intro',
      });
    } else {
      // 完成所有场景
      set({ phase: 'result' });
    }
  },

  completeGame: () => {
    set({ phase: 'result' });
  },

  resetGame: () => {
    set(initialState);
  },
}));

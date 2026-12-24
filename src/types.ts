export type Resistance = 'normal' | 'rare' | 'gold';

export interface ResistanceConfig {
  label: string;
  color: string;
  glow: string;
  examples: string[];
}

export const RESISTANCE_CONFIG: Record<Resistance, ResistanceConfig> = {
  normal: {
    label: '일반',
    color: '#5eb8ff',
    glow: 'rgba(94,184,255,0.45)',
    examples: ['설거지', '빨래 널기', '정리'],
  },
  rare: {
    label: '레어',
    color: '#a855f7',
    glow: 'rgba(168,85,247,0.45)',
    examples: ['방 청소', '장보기', '숙제'],
  },
  gold: {
    label: '골드',
    color: '#ffc44d',
    glow: 'rgba(255,196,77,0.5)',
    examples: ['세금 신고', '서류 작업', '병원 예약', '시험 공부'],
  },
};

export const RESISTANCE_ORDER: Resistance[] = ['normal', 'rare', 'gold'];

// 할 일 완료 기본 포인트
export const TODO_BASE_POINTS: Record<Resistance, number> = {
  normal: 30,
  rare: 50,
  gold: 70,
};

// 참기(습관 저항) 기본 포인트 — §4.2 감쇠 계산의 시작값
export const HABIT_BASE_POINTS: Record<Resistance, number> = {
  normal: 10,
  rare: 30,
  gold: 60,
};

export const HABIT_EXAMPLES: Record<Resistance, string[]> = {
  normal: ['릴스 그만 보기', 'SNS 그만 보기'],
  rare: ['야식 참기', '냉배달 참기'],
  gold: ['담배 참기', '충동구매 참기', '도박 참기'],
};

export interface Todo {
  id: string;
  title: string;
  resistance: Resistance;
  createdAt: number;
  completedAt: number | null;
  points: number | null;
  bonusMultiplier: number | null;
}

export interface Habit {
  id: string;
  name: string;
  resistance: Resistance;
  createdAt: number;
  windowStartAt: number | null;
  triggerCountInWindow: number;
}

export interface Reward {
  id: string;
  title: string;
  targetPoints: number;
  achievedAt: number | null;
  sharedGoalId: string | null;
  // 이 공유 목표를 달성 처리할 때 쓰는 비밀 값. 없으면 예전 방식대로 deviceToken을 씁니다.
  sharedOwnerToken?: string;
  counterpartReward: string | null;
}

export type PointSource = 'todo' | 'restraint';

export interface PointEvent {
  id: string;
  sourceType: PointSource;
  sourceId: string;
  title: string;
  resistance: Resistance;
  points: number;
  bonusMultiplier: number | null;
  createdAt: number;
}

export type Theme = 'dark' | 'light' | 'pink' | 'mint' | 'princess';

export interface ThemeOption {
  label: string;
  description: string;
  swatch: [string, string, string];
}

export const THEME_CONFIG: Record<Theme, ThemeOption> = {
  pink: {
    label: '파스텔 핑크',
    description: '포근하고 사랑스러운 톤',
    swatch: ['#fff0f5', '#ff8fb1', '#ffb6c9'],
  },
  dark: {
    label: '다크',
    description: '눈이 편안한 어두운 톤',
    swatch: ['#0d0f16', '#161822', '#5eb8ff'],
  },
  light: {
    label: '라이트',
    description: '깔끔하고 밝은 톤',
    swatch: ['#f5f6fa', '#ffffff', '#3b82f6'],
  },
  mint: {
    label: '민트',
    description: '상큼하고 산뜻한 톤',
    swatch: ['#eafbf6', '#2dd4bf', '#5eead4'],
  },
  princess: {
    label: '공주',
    description: '반짝이는 왕관 속 로열 톤 👑',
    swatch: ['#fdf4ff', '#f0b429', '#e88ef0'],
  },
};

export const THEME_ORDER: Theme[] = ['pink', 'mint', 'princess', 'dark', 'light'];

export interface AppState {
  onboarded: boolean;
  theme: Theme;
  deviceToken: string;
  todos: Todo[];
  habits: Habit[];
  rewards: Reward[];
  events: PointEvent[];
  totalPoints: number;
}

export const INITIAL_STATE: AppState = {
  onboarded: false,
  theme: 'dark',
  deviceToken: '',
  todos: [],
  habits: [],
  rewards: [],
  events: [],
  totalPoints: 0,
};

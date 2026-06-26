// Gamification logic for RocketTube
// Stored in localStorage for simplicity (no extra DB tables needed)

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // material symbol name
  color: string; // tailwind color class
  unlockedAt?: string; // ISO date
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  target: number;
  current: number;
  completed: boolean;
  type: 'daily' | 'weekly' | 'lifetime';
}

export interface GamificationState {
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string; // 'YYYY-MM-DD'
  unlockedBadges: string[]; // badge ids
  lifetimeUploads: number;
  lifetimeScheduled: number;
  lifetimeEdits: number;
  dailyMissionsCompletedDates: string[]; // 'YYYY-MM-DD'
}

const STORAGE_KEY = 'rockettube-gamification';

const XP_PER_LEVEL = 200;

export function getLevel(xp: number): { level: number; progress: number; xpInLevel: number; xpForNextLevel: number } {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpInLevel = xp % XP_PER_LEVEL;
  const progress = (xpInLevel / XP_PER_LEVEL) * 100;
  return { level, progress, xpInLevel, xpForNextLevel: XP_PER_LEVEL };
}

export function getLevelTitle(level: number): string {
  const titles = [
    '', // 0 placeholder
    'Rookie Creator',
    'Content Pilot',
    'Launch Specialist',
    'Upload Commander',
    'Orbit Engineer',
    'Deep Space Creator',
    'Galaxy Strategist',
    'Nebula Master',
    'Supernova Creator',
    'RocketTube Legend',
  ];
  return titles[Math.min(level, titles.length - 1)] || `Commander Lvl ${level}`;
}

export function getState(): GamificationState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

function defaultState(): GamificationState {
  return {
    xp: 0,
    level: 1,
    streak: 0,
    lastActiveDate: '',
    unlockedBadges: [],
    lifetimeUploads: 0,
    lifetimeScheduled: 0,
    lifetimeEdits: 0,
    dailyMissionsCompletedDates: [],
  };
}

function saveState(state: GamificationState) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addXP(amount: number): GamificationState {
  const state = getState();
  state.xp += amount;

  // Streak logic
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (state.lastActiveDate === yesterday) {
    state.streak += 1;
  } else if (state.lastActiveDate !== today) {
    state.streak = 1;
  }
  state.lastActiveDate = today;

  const newBadges = checkBadges(state);
  state.unlockedBadges = [...new Set([...state.unlockedBadges, ...newBadges])];

  saveState(state);
  return state;
}

export function recordUpload(): GamificationState {
  const state = getState();
  state.lifetimeUploads += 1;
  const updated = { ...state };
  saveState(updated);
  return addXP(50);
}

export function recordSchedule(): GamificationState {
  const state = getState();
  state.lifetimeScheduled += 1;
  saveState(state);
  return addXP(20);
}

export function recordEdit(): GamificationState {
  const state = getState();
  state.lifetimeEdits += 1;
  saveState(state);
  return addXP(5);
}

export const ALL_BADGES: Badge[] = [
  { id: 'first_upload', name: 'Primeiro Voo', description: 'Publicou seu primeiro vídeo', icon: 'rocket_launch', color: 'text-rose-400' },
  { id: 'ten_uploads', name: 'Criador Consistente', description: '10 vídeos publicados', icon: 'workspace_premium', color: 'text-amber-400' },
  { id: 'fifty_uploads', name: 'Veterano do Espaço', description: '50 vídeos publicados', icon: 'military_tech', color: 'text-indigo-400' },
  { id: 'first_schedule', name: 'Planejador', description: 'Agendou seu primeiro vídeo', icon: 'calendar_month', color: 'text-cyan-400' },
  { id: 'streak_7', name: 'Semana Estelar', description: '7 dias consecutivos ativos', icon: 'local_fire_department', color: 'text-orange-400' },
  { id: 'streak_30', name: 'Mês Orbital', description: '30 dias consecutivos ativos', icon: 'auto_awesome', color: 'text-purple-400' },
  { id: 'bulk_master', name: 'Mestre do Bulk', description: 'Editou 100 metadados', icon: 'edit_note', color: 'text-emerald-400' },
  { id: 'level_5', name: 'Orbit Engineer', description: 'Alcançou o Level 5', icon: 'star', color: 'text-yellow-400' },
  { id: 'level_10', name: 'RocketTube Legend', description: 'Alcançou o Level 10', icon: 'emoji_events', color: 'text-rose-500' },
];

function checkBadges(state: GamificationState): string[] {
  const newBadges: string[] = [];
  const has = (id: string) => state.unlockedBadges.includes(id);
  const { level } = getLevel(state.xp);

  if (!has('first_upload') && state.lifetimeUploads >= 1) newBadges.push('first_upload');
  if (!has('ten_uploads') && state.lifetimeUploads >= 10) newBadges.push('ten_uploads');
  if (!has('fifty_uploads') && state.lifetimeUploads >= 50) newBadges.push('fifty_uploads');
  if (!has('first_schedule') && state.lifetimeScheduled >= 1) newBadges.push('first_schedule');
  if (!has('streak_7') && state.streak >= 7) newBadges.push('streak_7');
  if (!has('streak_30') && state.streak >= 30) newBadges.push('streak_30');
  if (!has('bulk_master') && state.lifetimeEdits >= 100) newBadges.push('bulk_master');
  if (!has('level_5') && level >= 5) newBadges.push('level_5');
  if (!has('level_10') && level >= 10) newBadges.push('level_10');

  return newBadges;
}

export function getDailyMissions(state: GamificationState, videoCount: number, scheduledCount: number): Mission[] {
  const today = new Date().toISOString().split('T')[0];
  const completedToday = state.dailyMissionsCompletedDates.includes(today);

  return [
    {
      id: 'daily_upload',
      title: 'Lançamento Diário',
      description: 'Publique 1 vídeo hoje',
      icon: 'rocket_launch',
      xpReward: 100,
      target: 1,
      current: Math.min(videoCount, 1),
      completed: videoCount >= 1 || completedToday,
      type: 'daily',
    },
    {
      id: 'daily_schedule',
      title: 'Planejar Órbita',
      description: 'Agende 2 vídeos',
      icon: 'calendar_month',
      xpReward: 50,
      target: 2,
      current: Math.min(scheduledCount, 2),
      completed: scheduledCount >= 2,
      type: 'daily',
    },
    {
      id: 'lifetime_edits_10',
      title: 'Editor em Órbita',
      description: 'Edite 10 metadados',
      icon: 'edit_note',
      xpReward: 30,
      target: 10,
      current: Math.min(state.lifetimeEdits, 10),
      completed: state.lifetimeEdits >= 10,
      type: 'lifetime',
    },
    {
      id: 'streak_active',
      title: 'Manter Sequência',
      description: `Sequência atual: ${state.streak} dias`,
      icon: 'local_fire_department',
      xpReward: 25 * state.streak,
      target: 7,
      current: Math.min(state.streak, 7),
      completed: state.streak >= 7,
      type: 'weekly',
    },
  ];
}

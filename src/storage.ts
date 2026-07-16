import type { AppSettings, TeamMember } from './types';

const TEAM_KEY = 'dsgp-team-v2';
const SETTINGS_KEY = 'dsgp-settings';
const PREV_POLE_KEY = 'dsgp-prev-pole';

export const DEFAULT_TEAM: TeamMember[] = [
  { id: 'arturo', name: 'Arturo' },
  { id: 'naresh', name: 'Naresh' },
  { id: 'keesha', name: 'Keesha' },
  { id: 'saeng', name: 'Saeng' },
  { id: 'malleka', name: 'Malleka' },
  { id: 'jess', name: 'Jess' },
  { id: 'kevin', name: 'Kevin' },
  { id: 'amir', name: 'Amir' },
  { id: 'amine', name: 'Amine' },
  { id: 'chandan', name: 'Chandan' },
  { id: 'dominic', name: 'Dominic' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: false,
  allowConsecutivePole: false,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadTeam(): TeamMember[] {
  const parsed = safeParse<TeamMember[]>(localStorage.getItem(TEAM_KEY), DEFAULT_TEAM);
  if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_TEAM;
  return parsed.filter((m) => m && typeof m.id === 'string' && typeof m.name === 'string');
}

export function saveTeam(team: TeamMember[]): void {
  localStorage.setItem(TEAM_KEY, JSON.stringify(team));
}

export function loadSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...safeParse(localStorage.getItem(SETTINGS_KEY), {}) };
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadPreviousPoleId(): string | null {
  return localStorage.getItem(PREV_POLE_KEY);
}

export function savePreviousPoleId(id: string): void {
  localStorage.setItem(PREV_POLE_KEY, id);
}

export function createMemberId(): string {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

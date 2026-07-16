export interface TeamMember {
  id: string;
  name: string;
}

export type AppPhase =
  | 'idle'
  | 'shuffling'
  | 'ready'
  | 'meeting'
  | 'complete';

export type LightPhase = 'off' | 'counting' | 'lights-out' | 'done';

export type DriverStatus = 'ready' | 'shuffling' | 'locked' | 'presenting' | 'done' | 'skipped';

export interface GridSlot {
  member: TeamMember;
  status: DriverStatus;
  isPole: boolean;
}

export interface AppSettings {
  soundEnabled: boolean;
  allowConsecutivePole: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
}

export interface MeetingState {
  currentIndex: number;
  completedIds: Set<string>;
  skippedIds: Set<string>;
}

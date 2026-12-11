import missions from '../data/v2/missions.json';
import { projects } from '../data/projects';
import type { DomainEvent } from './events';
export const STORAGE_KEY = 'dimas-os:v2:state';
export type Preferences = { language: 'en' | 'id'; theme: 'teal' | 'night' | 'sand'; wallpaper: string; ambience: 'otomatis' | 'pagi' | 'sore' | 'malam' | 'hujan'; lampOn: boolean; volume: number; soundEnabled: boolean; animations: boolean; reducedMotion: 'system' | 'on'; muted: boolean; loop: boolean };
export type GameId = 'snake' | 'pong' | 'ttt';
export type SavedState = { version: 2; preferences: Preferences; events: Record<string, string[]>; achievements: string[]; highScores: Record<GameId, number> };
export const defaults: Preferences = { language: 'en', theme: 'teal', wallpaper: 'teal-tile', ambience: 'otomatis', lampOn: true, volume: .35, soundEnabled: false, animations: true, reducedMotion: 'system', muted: false, loop: false };
export const emptyState = (): SavedState => ({ version: 2, preferences: { ...defaults }, events: {}, achievements: [], highScores: { snake: 0, pong: 0, ttt: 0 } });
const validEvents: Record<string, string[]> = {
  'profile:viewed': ['profile'], 'project:viewed': [...projects.map(project => project.id), 'finger-vein', 'struktiva'],
  'scene:entered': ['developer', 'bawean', 'unesa'], 'hotspot:developer': ['computer','books','map','certificate','notes','lamp','window','dumbbell','phone','character'],
  'secret:found': ['lamp-ritual','terminal-secret','exercise'], 'terminal:help': ['help'],
};
const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
function validEvent(type: string, id: string) { return Object.hasOwn(validEvents, type) ? validEvents[type].includes(id) : (type === 'game:completed' && /^(snake|pong|ttt):[a-zA-Z0-9-]{1,80}$/.test(id)); }
const earned = (events: SavedState['events']) => missions.filter(mission => (events[mission.event]?.length ?? 0) >= mission.target).map(mission => mission.rewardAchievementId);
export function applyEvent(state: SavedState, event: DomainEvent): SavedState {
  if (!event || !validEvent(event.type, event.entityId)) return state;
  const current = state.events[event.type] ?? [];
  if (current.includes(event.entityId) || current.length >= 100) return state;
  const events = { ...state.events, [event.type]: [...current, event.entityId] };
  return { ...state, events, achievements: earned(events) };
}
export function parseState(raw: string | null): SavedState {
  const result = emptyState();
  if (!raw) return result;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isObject(data) || data.version !== 2) return result;
    if (isObject(data.preferences)) {
      const input = data.preferences;
      const choices = { language: ['en','id'], theme: ['teal','night','sand'], wallpaper: ['teal-tile','night-tile','sand-tile','bawean','unesa','developer'], ambience: ['otomatis','pagi','sore','malam','hujan'], reducedMotion: ['system','on'] };
      for (const key of Object.keys(choices) as (keyof typeof choices)[]) if (typeof input[key] === 'string' && choices[key].includes(input[key])) Object.assign(result.preferences, { [key]: input[key] });
      for (const key of ['lampOn','soundEnabled','animations','muted','loop'] as const) if (typeof input[key] === 'boolean') result.preferences[key] = input[key];
      if (typeof input.volume === 'number' && Number.isFinite(input.volume)) result.preferences.volume = Math.max(0, Math.min(1, input.volume));
    }
    if (isObject(data.events)) for (const [type, ids] of Object.entries(data.events)) if (Array.isArray(ids)) {
      const clean = [...new Set(ids.filter((id): id is string => typeof id === 'string' && validEvent(type, id)))].slice(0, 100);
      if (clean.length) result.events[type] = clean;
    }
    result.achievements = earned(result.events);
    if (isObject(data.highScores)) for (const game of ['snake','pong','ttt'] as const) {
      const score = data.highScores[game];
      if (typeof score === 'number' && Number.isInteger(score) && score >= 0 && score <= 100000) result.highScores[game] = score;
    }
  } catch { /* Corrupt storage falls back to safe defaults. */ }
  return result;
}

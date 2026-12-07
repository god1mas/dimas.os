export type Bounds = { x: number; y: number; width: number; height: number };
export type WindowMode = 'normal' | 'maximized' | 'left' | 'right';
export type ManagedWindow<Id extends string> = { id: Id; bounds: Bounds; normalBounds: Bounds; mode: WindowMode; minimized: boolean };
export const WINDOW_STORAGE_KEY = 'dimas.os.v2.window-layout';
export const TASKBAR_HEIGHT = 48;
export const MOBILE_BREAKPOINT = 700;

export function workArea(viewport = { width: window.innerWidth, height: window.innerHeight }) {
  return { width: viewport.width, height: Math.max(200, viewport.height - TASKBAR_HEIGHT) };
}
export function minimumSize(area: { width: number; height: number }) {
  return { width: Math.min(360, area.width), height: Math.min(250, area.height) };
}
export function clampBounds(bounds: Bounds, area: { width: number; height: number }): Bounds {
  const minimum = minimumSize(area);
  const width = Math.min(area.width, Math.max(minimum.width, bounds.width));
  const height = Math.min(area.height, Math.max(minimum.height, bounds.height));
  return { x: Math.min(Math.max(0, bounds.x), area.width - width), y: Math.min(Math.max(0, bounds.y), area.height - height), width, height };
}
export function modeBounds(mode: WindowMode, area: { width: number; height: number }): Bounds {
  if (mode === 'maximized') return { x: 0, y: 0, width: area.width, height: area.height };
  const leftWidth = Math.ceil(area.width / 2);
  return { x: mode === 'right' ? leftWidth : 0, y: 0, width: mode === 'right' ? area.width - leftWidth : leftWidth, height: area.height };
}
export function initialBounds(id: string, area: { width: number; height: number }): Bounds {
  const compact = ['welcome', 'help'].includes(id);
  const cv = id === 'cv';
  const width = Math.min(cv ? 860 : compact ? 720 : id === 'adventure' ? 1160 : 1110, Math.max(360, area.width - (id === 'adventure' ? 180 : 250)));
  const height = cv ? Math.min(690, area.height - 60) : compact ? Math.min(340, area.height - 60) : Math.min(790, area.height - 62);
  return clampBounds({ x: Math.round((area.width - width) / 2), y: compact ? Math.round(area.height * .17) : 52, width, height }, area);
}
function validBounds(value: unknown): value is Bounds {
  if (!value || typeof value !== 'object') return false;
  return ['x', 'y', 'width', 'height'].every(key => Number.isFinite((value as Record<string, unknown>)[key]) && Math.abs((value as Record<string, number>)[key]) < 100000);
}
export function readLayout(): Record<string, Bounds> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(WINDOW_STORAGE_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, value]) => validBounds(value)));
  } catch { return {}; }
}
export function saveLayout(layout: Record<string, Bounds>) {
  try { localStorage.setItem(WINDOW_STORAGE_KEY, JSON.stringify(layout)); return true; } catch { return false; }
}
export function resetLayout() { try { localStorage.removeItem(WINDOW_STORAGE_KEY); } catch { /* In-memory reset still works. */ } }
export function resizeBounds(origin: Bounds, direction: string, dx: number, dy: number, area: { width: number; height: number }): Bounds {
  const minimum = minimumSize(area);
  let left = origin.x, top = origin.y, right = origin.x + origin.width, bottom = origin.y + origin.height;
  if (direction.includes('w')) left = Math.max(0, Math.min(right - minimum.width, left + dx));
  if (direction.includes('e')) right = Math.min(area.width, Math.max(left + minimum.width, right + dx));
  if (direction.includes('n')) top = Math.max(0, Math.min(bottom - minimum.height, top + dy));
  if (direction.includes('s')) bottom = Math.min(area.height, Math.max(top + minimum.height, bottom + dy));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

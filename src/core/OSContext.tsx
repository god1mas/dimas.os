import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { emit, type DomainEvent } from './events';
import { applyEvent, emptyState, parseState, STORAGE_KEY, type SavedState, type Preferences, type GameId } from './store';
import { useSystemMotion } from '../hooks/environment';
import achievements from '../data/v2/achievements.json';
import { missionsEn } from '../data/v2/english';
type Toast = { id: number; message: string };
type OS = { state: SavedState; storageAvailable: boolean; reduced: boolean; discover: (id: string, message: string) => void; notify: (message: string) => void; setPreferences: (patch: Partial<Preferences>) => void; resetProgress: () => void; recordScore: (game: GameId, score: number, session: string) => void };
const Context = createContext<OS | null>(null);
export function OSProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SavedState>(() => {
    let saved: SavedState;
    try { saved = parseState(localStorage.getItem(STORAGE_KEY)); } catch { saved = emptyState(); }
    const requested = new URLSearchParams(location.search).get('lang');
    return requested === 'en' || requested === 'id' ? { ...saved, preferences: { ...saved.preferences, language: requested } } : saved;
  });
  const [storageAvailable, setStorageAvailable] = useState(true);
  const currentState = useRef(state);
  const systemMotion = useSystemMotion();
  const counter = useRef(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const notify = useCallback((message: string) => setToasts(current => [...current.slice(-2), { id: ++counter.current, message }]), []);
  const commit = useCallback((next: SavedState) => {
    currentState.current = next; setState(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setStorageAvailable(true); } catch { setStorageAvailable(false); }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState.current)); } catch { setStorageAvailable(false); }
    const onEvent = (event: Event) => {
      const before = currentState.current;
      const next = applyEvent(before, (event as CustomEvent<DomainEvent>).detail);
      if (next === before) return;
      commit(next);
      for (const id of next.achievements) if (!before.achievements.includes(id)) { const achievement = achievements.find(item => item.id === id); notify(next.preferences.language === 'en' ? 'Achievement unlocked: ' + (achievement ? missionsEn[achievement.missionId]?.achievement ?? achievement.title : id) : 'Pencapaian terbuka: ' + (achievement?.title ?? id)); emit('reward:earned', id); }
    };
    window.addEventListener('dimas:interaction', onEvent);
    return () => window.removeEventListener('dimas:interaction', onEvent);
  }, [commit, notify]);
  const discover = useCallback((id: string, message: string) => {
    if (currentState.current.events['secret:found']?.includes(id)) return;
    emit('secret:found', id); notify(message);
  }, [notify]);
  const setPreferences = useCallback((patch: Partial<Preferences>) => {
    const before = currentState.current;
    commit(parseState(JSON.stringify({ ...before, preferences: { ...before.preferences, ...patch } })));
  }, [commit]);
  const resetProgress = useCallback(() => { const language = currentState.current.preferences.language; commit({ ...emptyState(), preferences: currentState.current.preferences }); notify(language === 'en' ? 'Explorer progress reset. Preferences retained.' : 'Progres penjelajah direset. Preferensi tetap tersimpan.'); }, [commit, notify]);
  const recordScore = useCallback((game: GameId, score: number, session: string) => {
    const before = currentState.current;
    if (!Number.isInteger(score) || score < 0 || score > 100000 || before.events['game:completed']?.includes(session)) return;
    commit({ ...before, highScores: { ...before.highScores, [game]: Math.max(before.highScores[game], score) } });
    emit('game:completed', session);
  }, [commit]);
  useEffect(() => {
    if (!toasts.length) return;
    const timer = window.setTimeout(() => setToasts(current => current.slice(1)), 6500);
    return () => clearTimeout(timer);
  }, [toasts]);
  const reduced = systemMotion || state.preferences.reducedMotion === 'on' || !state.preferences.animations;
  return <Context.Provider value={{ state, storageAvailable, reduced, discover, notify, setPreferences, resetProgress, recordScore }}>{children}<aside className="toast-stack" aria-label={state.preferences.language === 'en' ? 'Notifications' : 'Notifikasi'} aria-live="polite">{toasts.map(toast => <div className="os-toast" key={toast.id}><img src="/assets/v2/icons/rahasia.svg" alt="" /><p>{toast.message}</p><button onClick={() => setToasts(current => current.filter(item => item.id !== toast.id))} aria-label={state.preferences.language === 'en' ? 'Dismiss notification' : 'Tutup notifikasi'}>×</button></div>)}</aside></Context.Provider>;
}
export function useOS() { const context = useContext(Context); if (!context) throw new Error('OSProvider missing'); return context; }

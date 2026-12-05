import { useCallback, useEffect, useRef, useState } from 'react';
import { useOS } from '../core/OSContext';
import { usePageActivity } from '../hooks/environment';
import type { GameId } from '../core/store';
export function useSession(game: GameId, active: boolean) {
  const { recordScore } = useOS();
  const available = usePageActivity(active);
  const [paused, setPaused] = useState(true);
  const [started, setStarted] = useState(false);
  const id = useRef(game + ':' + crypto.randomUUID());
  const awarded = useRef(false);
  useEffect(() => { if (!available) setPaused(true); }, [available]);
  useEffect(() => { const blur = () => setPaused(true); window.addEventListener('blur', blur); return () => window.removeEventListener('blur', blur); }, []);
  const finish = useCallback((score: number) => { if (!awarded.current) { awarded.current = true; recordScore(game, score, id.current); } setPaused(true); }, [game, recordScore]);
  const restart = () => { id.current = game + ':' + crypto.randomUUID(); awarded.current = false; setStarted(true); setPaused(false); };
  const toggle = useCallback(() => { setStarted(true); setPaused(value => !value); }, []);
  return { paused, started, running: available && !paused, toggle, finish, restart };
}

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import playlist from '../data/v2/playlist.json';
import { useOS } from './OSContext';
import type { DomainEvent } from './events';
type AudioState = { index: number; playing: boolean; time: number; duration: number; error: string };
type AudioAPI = AudioState & { play: () => void; pause: () => void; select: (index: number, start?: boolean) => void; seek: (seconds: number) => void };
const Context = createContext<AudioAPI | null>(null);
export function AudioProvider({ children }: { children: React.ReactNode }) {
  const { state: saved } = useOS();
  const preferences = saved.preferences;
  const prefs = useRef(preferences); prefs.current = preferences;
  const music = useRef<HTMLAudioElement | null>(null);
  const effect = useRef<HTMLAudioElement | null>(null);
  const track = useRef(0);
  const requested = useRef(false);
  const fallback = useRef(false);
  const ducked = useRef(false);
  const [state, setState] = useState<AudioState>({ index: 0, playing: false, time: 0, duration: 0, error: '' });
  const setVolume = useCallback(() => { if (music.current) music.current.volume = prefs.current.muted ? 0 : prefs.current.volume * (ducked.current ? .4 : 1); if (effect.current) effect.current.volume = prefs.current.muted ? 0 : prefs.current.volume; }, []);
  const attempt = useCallback(() => {
    const audio = music.current;
    if (!audio) return;
    requested.current = true;
    void audio.play().catch(() => { if (requested.current && audio.paused) setState(current => ({ ...current, playing: false, error: 'Audio belum dapat diputar. Coba tekan Putar kembali.' })); });
  }, []);
  const select = useCallback((index: number, start = false) => {
    const audio = music.current;
    if (!audio) return;
    requested.current = false; audio.pause(); track.current = (index + playlist.length) % playlist.length; fallback.current = false;
    const item = playlist[track.current];
    audio.src = (audio.canPlayType('audio/ogg') ? item.src : item.fallback).replace('assets/', '/assets/v2/');
    fallback.current = !audio.canPlayType('audio/ogg');
    setState({ index: track.current, playing: false, time: 0, duration: 0, error: '' });
    if (start) attempt();
  }, [attempt]);
  const play = useCallback(() => { if (!music.current?.getAttribute('src')) select(track.current, true); else attempt(); }, [attempt, select]);
  const pause = useCallback(() => { requested.current = false; music.current?.pause(); }, []);
  useEffect(() => {
    const audio = new Audio(); const sfx = new Audio();
    audio.preload = 'none'; sfx.preload = 'none'; music.current = audio; effect.current = sfx;
    audio.loop = prefs.current.loop; setVolume();
    const update = () => setState(current => ({ ...current, index: track.current, playing: !audio.paused, error: audio.paused ? current.error : '', time: Number.isFinite(audio.currentTime) ? audio.currentTime : 0, duration: Number.isFinite(audio.duration) ? audio.duration : 0 }));
    const onEnded = () => { if (requested.current) select(track.current + 1, true); };
    const onError = () => {
      if (!fallback.current) { fallback.current = true; audio.src = playlist[track.current].fallback.replace('assets/', '/assets/v2/'); if (requested.current) attempt(); }
      else { requested.current = false; setState(current => ({ ...current, playing: false, error: 'Berkas audio tidak tersedia. Pilih lagu lain atau coba lagi.' })); }
    };
    const restore = () => { ducked.current = false; setVolume(); };
    const soundNames: Record<string, string> = { 'app:opened': 'buka', 'app:closed': 'tutup', 'scene:entered': 'pindah-dunia', 'secret:found': 'rahasia', 'reward:earned': 'pencapaian', 'game:point': 'game-point' };
    const onInteraction = (event: Event) => {
      const name = soundNames[(event as CustomEvent<DomainEvent>).detail.type];
      if (!name || !prefs.current.soundEnabled || prefs.current.muted || document.hidden) return;
      sfx.pause(); sfx.src = '/assets/v2/audio/' + name + '.mp3'; ducked.current = true; setVolume();
      void sfx.play().catch(restore);
    };
    for (const type of ['play','pause','timeupdate','loadedmetadata','durationchange']) audio.addEventListener(type, update);
    audio.addEventListener('ended', onEnded); audio.addEventListener('error', onError);
    sfx.addEventListener('ended', restore); sfx.addEventListener('error', restore);
    window.addEventListener('dimas:interaction', onInteraction);
    return () => {
      requested.current = false;
      for (const type of ['play','pause','timeupdate','loadedmetadata','durationchange']) audio.removeEventListener(type, update);
      audio.removeEventListener('ended', onEnded); audio.removeEventListener('error', onError);
      sfx.removeEventListener('ended', restore); sfx.removeEventListener('error', restore);
      window.removeEventListener('dimas:interaction', onInteraction);
      audio.pause(); sfx.pause(); audio.removeAttribute('src'); sfx.removeAttribute('src'); audio.load(); sfx.load();
      music.current = null; effect.current = null;
    };
  }, [attempt, select, setVolume]);
  useEffect(() => { setVolume(); if (music.current) music.current.loop = preferences.loop; if (!preferences.soundEnabled) { effect.current?.pause(); ducked.current = false; setVolume(); } }, [preferences.volume, preferences.muted, preferences.loop, preferences.soundEnabled, setVolume]);
  const seek = useCallback((seconds: number) => { if (music.current && Number.isFinite(music.current.duration)) music.current.currentTime = Math.max(0, Math.min(music.current.duration, seconds)); }, []);
  return <Context.Provider value={{ ...state, play, pause, select, seek }}>{children}</Context.Provider>;
}
export function useAudio() { const value = useContext(Context); if (!value) throw new Error('AudioProvider missing'); return value; }

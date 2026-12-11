import { useCallback, useEffect } from 'react';
import { useOS } from './core/OSContext';
import type { Localized } from './data/projects';

export type Language = 'en' | 'id';
export const pick = (value: Localized, language: Language) => value[language];

export function useLocale() {
  const { state, setPreferences } = useOS();
  const language = state.preferences.language;
  const text = useCallback((en: string, id: string) => language === 'en' ? en : id, [language]);
  const setLanguage = useCallback((next: Language) => setPreferences({ language: next }), [setPreferences]);
  const toggleLanguage = useCallback(() => setPreferences({ language: language === 'en' ? 'id' : 'en' }), [language, setPreferences]);
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'en' ? 'DIMAS.OS — Interactive Portfolio & Digital Adventure' : 'DIMAS.OS — Portofolio Interaktif & Petualangan Digital';
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta) meta.content = language === 'en'
      ? 'Explore Dimas Abdus Syukur’s projects, experience, and skills through a retro desktop and 2D adventure.'
      : 'Jelajahi proyek, pengalaman, dan keahlian Dimas Abdus Syukur melalui desktop retro dan petualangan 2D.';
  }, [language]);
  return {
    language,
    text, setLanguage, toggleLanguage,
  };
}

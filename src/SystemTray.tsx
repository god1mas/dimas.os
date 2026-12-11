import { useEffect, useState } from 'react';
import { useLocale } from './i18n';

type Battery = EventTarget & { level: number; charging: boolean; addEventListener(type: 'levelchange' | 'chargingchange', listener: EventListener): void; removeEventListener(type: 'levelchange' | 'chargingchange', listener: EventListener): void };
type BatteryNavigator = Navigator & { getBattery?: () => Promise<Battery> };

export default function SystemTray() {
  const { language, text, toggleLanguage } = useLocale();
  const [time, setTime] = useState(() => new Date());
  const [battery, setBattery] = useState<{ level: number; charging: boolean } | null>(null);
  useEffect(() => {
    let interval: number | undefined;
    const sync = () => {
      window.clearInterval(interval);
      if (document.hidden) return;
      setTime(new Date());
      interval = window.setInterval(() => setTime(new Date()), 30_000);
    };
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => { document.removeEventListener('visibilitychange', sync); window.clearInterval(interval); };
  }, []);
  useEffect(() => {
    let mounted = true;
    let cleanup = () => {};
    const getBattery = (navigator as BatteryNavigator).getBattery;
    if (typeof getBattery === 'function') {
      try {
        getBattery.call(navigator).then(source => {
          if (!mounted) return;
          const update = () => setBattery({ level: source.level, charging: source.charging });
          update();
          source.addEventListener('levelchange', update);
          source.addEventListener('chargingchange', update);
          cleanup = () => { source.removeEventListener('levelchange', update); source.removeEventListener('chargingchange', update); };
        }).catch(() => { if (mounted) setBattery(null); });
      } catch { setBattery(null); }
    }
    return () => { mounted = false; cleanup(); };
  }, []);
  const locale = language === 'en' ? 'en-US' : 'id-ID';
  return <div className="system-tray" aria-label={text('System tray', 'Area sistem')}>
    <button className="tray-language" onClick={toggleLanguage} title={text('Switch language', 'Ganti bahasa')} aria-label={text(`Language ${language.toUpperCase()}; switch language`, `Bahasa ${language.toUpperCase()}; ganti bahasa`)}>{language.toUpperCase()}</button>
    <span className="tray-battery" role="status">{battery ? `${battery.charging ? '⚡ ' : ''}${text('Battery', 'Baterai')} ${Math.round(battery.level * 100)}%` : text('Battery unavailable', 'Baterai tidak tersedia')}</span>
    <span className="tray-battery-compact" aria-label={battery ? `${text('Battery', 'Baterai')} ${Math.round(battery.level * 100)}%` : text('Battery unavailable', 'Baterai tidak tersedia')}>{battery ? `${battery.charging ? '⚡' : '▰'}${Math.round(battery.level * 100)}%` : '▰—'}</span>
    <time dateTime={time.toISOString()} aria-label={text('Local date and time', 'Tanggal dan waktu setempat')}><span className="tray-date">{time.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })} · </span><span className="tray-date-compact">{time.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' })} </span>{time.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}</time>
  </div>;
}

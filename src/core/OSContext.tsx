import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { emit } from './events';
type Toast = { id: number; message: string };
type OS = { discover: (id: string, message: string) => void; notify: (message: string) => void };
const Context = createContext<OS | null>(null);
export function OSProvider({ children }: { children: React.ReactNode }) {
  const secrets = useRef(new Set<string>());
  const counter = useRef(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const notify = useCallback((message: string) => setToasts(current => [...current.slice(-2), { id: ++counter.current, message }]), []);
  const discover = useCallback((id: string, message: string) => {
    if (secrets.current.has(id)) return;
    secrets.current.add(id); emit('secret:found', id); notify(message);
  }, [notify]);
  useEffect(() => {
    if (!toasts.length) return;
    const timer = window.setTimeout(() => setToasts(current => current.slice(1)), 6500);
    return () => clearTimeout(timer);
  }, [toasts]);
  return <Context.Provider value={{ discover, notify }}>{children}<aside className="toast-stack" aria-label="Notifikasi" aria-live="polite">{toasts.map(toast => <div className="os-toast" key={toast.id}><img src="/assets/v2/icons/rahasia.svg" alt="" /><p>{toast.message}</p><button onClick={() => setToasts(current => current.filter(item => item.id !== toast.id))} aria-label="Tutup notifikasi">×</button></div>)}</aside></Context.Provider>;
}
export function useOS() { const context = useContext(Context); if (!context) throw new Error('OSProvider missing'); return context; }

import { useEffect, useRef, useState } from 'react';
import type { AppId } from '../App';
import commands from '../data/v2/terminal-commands.json';
import { emit } from '../core/events';
import { useOS } from '../core/OSContext';
const actions: Record<string, AppId> = { 'app:about': 'about', 'app:projects': 'projects', 'app:skills': 'skills', 'app:journey': 'journey', 'app:contact': 'contact', 'app:cv': 'cv', 'app:world-map': 'world-map', 'app:missions': 'missions' };
type Line = { text: string; github?: boolean };
export default function Terminal({ open, close, active }: { open: (id: AppId) => void; close: () => void; active: boolean }) {
  const { discover } = useOS();
  const [lines, setLines] = useState<Line[]>([{ text: 'DIMAS.OS / TERMINAL\nKetik bantuan untuk melihat perintah. ↑ ↓ untuk riwayat.' }]);
  const [input, setInput] = useState('');
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const draft = useRef('');
  const field = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!active) return; const frame = requestAnimationFrame(() => field.current?.focus()); return () => cancelAnimationFrame(frame); }, [active]);
  useEffect(() => { if (output.current) output.current.scrollTop = output.current.scrollHeight; }, [lines]);
  function run() {
    const entered = input.trim();
    if (!entered) return;
    history.current = [...history.current, entered].slice(-100); cursor.current = history.current.length; draft.current = ''; setInput('');
    const command = commands.commands.find(item => item.name === entered.toLowerCase() || item.aliases.includes(entered.toLowerCase()));
    if (command?.action === 'clear') { setLines([]); return; }
    let result: Line = { text: commands.unknownMessage };
    if (command?.action === 'print:help') { result = { text: commands.commands.map(item => item.name.padEnd(12) + item.description).join('\n') }; emit('terminal:help', 'help'); }
    else if (command?.action === 'print:github') result = { text: 'GitHub Dimas → github.com/god1mas', github: true };
    else if (command?.action === 'event:secret:found') { discover('terminal-secret', 'Kamu menemukan pesan tersembunyi.'); result = { text: 'Pesan rahasia: rasa ingin tahu membuka pintu baru. Selamat menjelajah!' }; }
    else if (command?.action === 'close') { close(); return; }
    else if (command && actions[command.action]) { open(actions[command.action]); result = { text: command.description + '…' }; }
    setLines(current => [...current, { text: commands.prompt + ' ' + entered }, result].slice(-100));
  }
  return <div className="terminal"><div className="terminal-toolbar"><span>TERMINAL / PERINTAH LOKAL</span><button onClick={() => setLines([])}>Bersihkan layar</button></div><div className="terminal-output" ref={output} role="log" aria-label="Keluaran terminal" aria-live="polite">{lines.map((line, index) => <div key={index}>{line.github ? <a href="https://github.com/god1mas" target="_blank" rel="noreferrer">{line.text} ↗</a> : line.text}</div>)}</div><form onSubmit={event => { event.preventDefault(); run(); }}><label htmlFor="terminal-command">{commands.prompt}</label><input id="terminal-command" ref={field} aria-label="Perintah terminal" value={input} maxLength={160} autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={event => setInput(event.target.value)} onKeyDown={event => {
    if (event.key === 'ArrowUp') { event.preventDefault(); if (cursor.current === history.current.length) draft.current = input; cursor.current = Math.max(0, cursor.current - 1); setInput(history.current[cursor.current] ?? ''); }
    if (event.key === 'ArrowDown') { event.preventDefault(); cursor.current = Math.min(history.current.length, cursor.current + 1); setInput(history.current[cursor.current] ?? draft.current); }
  }} /><button type="submit">Jalankan</button></form><p className="terminal-hint">Simulasi terminal DIMAS.OS. Perintah tersedia melalui “bantuan”.</p></div>;
}

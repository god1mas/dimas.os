import { useEffect, useRef, useState } from 'react';
import type { AppId } from '../App';
import commands from '../data/v2/terminal-commands.json';
import { emit } from '../core/events';
import { useOS } from '../core/OSContext';
import { useLocale } from '../i18n';
import { terminalEn } from '../data/v2/english';
const actions: Record<string, AppId> = { 'app:about': 'about', 'app:projects': 'projects', 'app:skills': 'skills', 'app:journey': 'journey', 'app:contact': 'contact', 'app:cv': 'cv', 'app:world-map': 'world-map', 'app:missions': 'missions' };
type Line = { text: string; github?: boolean };
export default function Terminal({ open, close, active }: { open: (id: AppId) => void; close: () => void; active: boolean }) {
  const { discover } = useOS();
  const { language, text } = useLocale();
  const [lines, setLines] = useState<Line[]>([{ text: 'DIMAS.OS / TERMINAL\n' + text('Type help for commands. ↑ ↓ for history.', 'Ketik bantuan untuk perintah. ↑ ↓ untuk riwayat.') }]);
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
    const command = commands.commands.find(item => item.name === entered.toLowerCase() || item.aliases.includes(entered.toLowerCase()) || terminalEn[item.action]?.name === entered.toLowerCase());
    if (command?.action === 'clear') { setLines([]); return; }
    let result: Line = { text: text('Unknown command. Type help.', commands.unknownMessage) };
    if (command?.action === 'print:help') { result = { text: commands.commands.map(item => (language === 'en' ? terminalEn[item.action]?.name ?? item.name : item.name).padEnd(12) + (language === 'en' ? terminalEn[item.action]?.description ?? item.description : item.description)).join('\n') }; emit('terminal:help', 'help'); }
    else if (command?.action === 'print:github') result = { text: 'GitHub Dimas → github.com/god1mas', github: true };
    else if (command?.action === 'event:secret:found') { discover('terminal-secret', text('You found a hidden message.', 'Kamu menemukan pesan tersembunyi.')); result = { text: text('Secret message: curiosity opens new doors. Enjoy exploring!', 'Pesan rahasia: rasa ingin tahu membuka pintu baru. Selamat menjelajah!') }; }
    else if (command?.action === 'close') { close(); return; }
    else if (command && actions[command.action]) { open(actions[command.action]); result = { text: (language === 'en' ? terminalEn[command.action]?.description ?? command.description : command.description) + '…' }; }
    setLines(current => [...current, { text: commands.prompt + ' ' + entered }, result].slice(-100));
  }
  return <div className="terminal"><div className="terminal-toolbar"><span>{text('TERMINAL / LOCAL COMMANDS', 'TERMINAL / PERINTAH LOKAL')}</span><button onClick={() => setLines([])}>{text('Clear screen', 'Bersihkan layar')}</button></div><div className="terminal-output" ref={output} role="log" aria-label={text('Terminal output', 'Keluaran terminal')} aria-live="polite">{lines.map((line, index) => <div key={index}>{line.github ? <a href="https://github.com/god1mas" target="_blank" rel="noopener noreferrer">{line.text} ↗</a> : line.text}</div>)}</div><form onSubmit={event => { event.preventDefault(); run(); }}><label htmlFor="terminal-command">{commands.prompt}</label><input id="terminal-command" ref={field} aria-label={text('Terminal command', 'Perintah terminal')} value={input} maxLength={160} autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={event => setInput(event.target.value)} onKeyDown={event => {
    if (event.key === 'ArrowUp') { event.preventDefault(); if (cursor.current === history.current.length) draft.current = input; cursor.current = Math.max(0, cursor.current - 1); setInput(history.current[cursor.current] ?? ''); }
    if (event.key === 'ArrowDown') { event.preventDefault(); cursor.current = Math.min(history.current.length, cursor.current + 1); setInput(history.current[cursor.current] ?? draft.current); }
  }} /><button type="submit">{text('Run', 'Jalankan')}</button></form><p className="terminal-hint">{text('DIMAS.OS terminal simulation. Type “help” to see commands.', 'Simulasi terminal DIMAS.OS. Ketik “bantuan” untuk melihat perintah.')}</p></div>;
}

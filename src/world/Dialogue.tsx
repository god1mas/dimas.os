import { useEffect, useRef, useState } from 'react';
import data from '../data/v2/dialogues.json';
import type { AppId } from '../App';
import { useLocale } from '../i18n';
import { dialoguesEn } from '../data/v2/english';
type Choice = { label: string; next: string | null; action?: string };
type Node = { speaker: string; text: string; choices: Choice[] };
const nodes: Record<string, Node> = data.nodes;
const actions: Record<string, AppId> = { 'app:about': 'about', 'app:projects': 'projects', 'app:world-map': 'world-map', 'app:journey': 'journey', 'app:skills': 'skills' };
export default function Dialogue({ start, close, open, exercise, label = 'Dialog Dimas' }: { start: string; close: () => void; open: (id: AppId) => void; exercise?: () => void; label?: string }) {
  const { language, text } = useLocale();
  const [nodeId, setNodeId] = useState(start);
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  const node = nodes[nodeId] ?? nodes.root;
  useEffect(() => { panel.current?.querySelector('button')?.focus(); }, [nodeId]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); closeRef.current(); }
      if (event.key === 'Tab') {
        const buttons = panel.current?.querySelectorAll<HTMLButtonElement>('button');
        if (!buttons?.length) return;
        if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons[buttons.length - 1].focus(); }
        else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) { event.preventDefault(); buttons[0].focus(); }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
  function choose(choice: Choice) {
    if (choice.action === 'effect:exercise') { close(); exercise?.(); return; }
    if (choice.action && actions[choice.action]) { close(); open(actions[choice.action]); return; }
    if (choice.next && nodes[choice.next]) setNodeId(choice.next); else close();
  }
  return <div className="world-dialog branching-dialog" role="dialog" aria-modal="true" aria-label={text('Dimas dialogue', label)} ref={panel}><img src="/assets/v2/characters/portrait.png" alt={text('Pixel art portrait of Dimas', 'Potret ilustrasi Dimas')} /><div><small>{node.speaker.toUpperCase()} / {text('ADVENTURE', 'PETUALANGAN')}</small>{nodeId === 'hobby' && <p className="draft-label">{text('Personal story draft — not confirmed by the owner.', 'Draf cerita personal — belum dikonfirmasi pemilik.')}</p>}<h2>{language === 'en' ? dialoguesEn[nodeId]?.text ?? node.text : node.text}</h2><div className="dialog-choices">{node.choices.filter(choice => choice.label !== 'Tutup').map((choice, index) => <button className="retro-button" key={`${nodeId}-${index}`} onClick={() => choose(choice)}>{language === 'en' ? dialoguesEn[nodeId]?.choices[index] ?? choice.label : choice.label}</button>)}<button className="retro-button" onClick={close}>{text('Close dialogue', 'Tutup dialog')}</button></div></div></div>;
}

import { useEffect, useRef, useState } from 'react';
import { newSnake, snakeStep, newPong, pongStep, tttResult, type Direction, type Mark } from './models';
import { useSession } from './useSession';
import { useOS } from '../core/OSContext';
import { emit } from '../core/events';
import type { GameId } from '../core/store';
import games from '../data/v2/games.json';

export default function Arcade({ active }: { active: boolean }) {
  const [game, setGame] = useState<GameId | null>(null);
  const { state } = useOS();
  if (game) return <div className="v2-panel arcade"><button className="text-back" onClick={() => setGame(null)}>← Kembali ke arkade</button>{game === 'snake' ? <Snake active={active} /> : game === 'pong' ? <Pong active={active} /> : <TicTacToe active={active} />}</div>;
  return <div className="v2-panel arcade"><small>ARKADE / TIGA PERMAINAN</small><h1>Istirahat sebentar?</h1><p>Pilih permainan. Skor tertinggi tersimpan di perangkat ini.</p><div className="arcade-cards">{games.games.map(item => <button key={item.id} onClick={() => setGame(item.id as GameId)}><img src={'/assets/v2/games/' + item.assets[0] + '.png'} alt="" /><h2>{item.name}</h2><p>{item.rules}</p><small>Skor tertinggi: {state.highScores[item.id as GameId]}</small><b>Mainkan →</b></button>)}</div></div>;
}
function Controls({ session, over, restart }: { session: ReturnType<typeof useSession>; over: boolean; restart: () => void }) {
  return <div className="game-controls">{!over && <button className="retro-button" onClick={event => { const board = event.currentTarget.closest('.arcade')?.querySelector<HTMLElement>('[data-game-board]'); session.toggle(); board?.focus(); }}>{!session.started ? 'Mulai permainan' : session.paused ? 'Lanjutkan' : 'Jeda'}</button>}<button className="retro-button" onClick={restart}>Mulai ulang</button></div>;
}
function Snake({ active }: { active: boolean }) {
  const [model, setModel] = useState(newSnake);
  const current = useRef(model);
  const direction = useRef<Direction>('right');
  const queued = useRef(false);
  const session = useSession('snake', active);
  const { state } = useOS();
  const changeDirection = (next: Direction) => { if (session.running && !queued.current) { direction.current = next; queued.current = true; } };
  useEffect(() => {
    if (!session.running || model.over) return;
    const tick = window.setInterval(() => {
      const previous = current.current;
      const next = snakeStep(previous, direction.current);
      current.current = next; direction.current = next.direction; queued.current = false; setModel(next);
      if (next.score > previous.score) emit('game:point', 'snake');
      if (next.over) session.finish(next.score);
    }, 160);
    return () => clearInterval(tick);
  }, [session.running, session.finish, model.over]);
  useEffect(() => {
    if (!active) return;
    const keys: Record<string, Direction> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    const handler = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).matches('input,textarea,select')) return;
      if (keys[event.key] && session.running) { event.preventDefault(); if (!queued.current) { direction.current = keys[event.key]; queued.current = true; } }
      if (event.code === 'Space' && (event.target as HTMLElement).matches('[data-game-board]') && !model.over) { event.preventDefault(); session.toggle(); }
    };
    window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler);
  }, [active, session.running, session.toggle, model.over]);
  function restart() { const fresh = newSnake(); current.current = fresh; setModel(fresh); direction.current = 'right'; queued.current = false; session.restart(); }
  return <><small>ARKADE / 01</small><h1>Ular Pixel</h1><p>Ambil buah. Hindari dinding dan tubuh sendiri. Gunakan tombol panah atau kontrol di bawah. Spasi pada papan untuk jeda.</p><div className="game-status" role="status">Skor {model.score} · Tertinggi {state.highScores.snake} · {model.over ? 'Permainan selesai' : session.paused ? 'Dijeda' : 'Bermain'}</div><div className="snake-board" role="group" tabIndex={0} data-game-board aria-label={'Papan Ular Pixel, skor ' + model.score} data-running={session.running} data-head={model.body[0].x + ',' + model.body[0].y}>{model.body.map((part, index) => <img key={index} src={'/assets/v2/games/snake-' + (index ? 'body' : 'head') + '.png'} style={{ left: part.x * 5 + '%', top: part.y / 14 * 100 + '%' }} alt="" />)}<img src="/assets/v2/games/apple.png" style={{ left: model.apple.x * 5 + '%', top: model.apple.y / 14 * 100 + '%' }} alt="" />{(session.paused || model.over) && <span className="game-overlay">{model.over ? 'PERMAINAN SELESAI' : session.started ? 'DIJEDA' : 'SIAP BERMAIN?'}</span>}</div><div className="dpad" aria-label="Kontrol Ular Pixel"><button onClick={() => changeDirection('up')} aria-label="Gerak atas">↑</button><button onClick={() => changeDirection('left')} aria-label="Gerak kiri">←</button><button onClick={() => changeDirection('down')} aria-label="Gerak bawah">↓</button><button onClick={() => changeDirection('right')} aria-label="Gerak kanan">→</button></div><Controls session={session} over={model.over} restart={restart} /></>;
}
function Pong({ active }: { active: boolean }) {
  const [model, setModel] = useState(newPong);
  const current = useRef(model);
  const movement = useRef(0);
  const session = useSession('pong', active);
  const { state } = useOS();
  useEffect(() => {
    if (!session.running || model.over) { movement.current = 0; return; }
    let frame = 0; let previous = 0;
    const tick = (now: number) => {
      const before = current.current;
      const next = pongStep(before, previous ? Math.min(.033, (now - previous) / 1000) : .016, movement.current);
      previous = now; current.current = next; setModel(next);
      if (before.left !== next.left || before.right !== next.right) emit('game:point', 'pong');
      if (next.over) { session.finish(next.left); return; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); movement.current = 0; };
  }, [session.running, session.finish, model.over]);
  useEffect(() => {
    if (!active) return;
    const down = (event: KeyboardEvent) => { if (event.code === 'Space' && (event.target as HTMLElement).matches('[data-game-board]') && !model.over) { event.preventDefault(); session.toggle(); return; } if (!session.running) return; if (event.key === 'ArrowUp' || event.key === 'ArrowDown') { event.preventDefault(); movement.current = event.key === 'ArrowUp' ? -1 : 1; } };
    const up = (event: KeyboardEvent) => { if (event.key === 'ArrowUp' || event.key === 'ArrowDown') movement.current = 0; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [active, session.running, session.toggle, model.over]);
  function restart() { const fresh = newPong(); current.current = fresh; setModel(fresh); movement.current = 0; session.restart(); }
  return <><small>ARKADE / 02</small><h1>Pong Retro</h1><p>Kamu di kiri, komputer di kanan. Pemain pertama yang meraih 5 poin menang. Tahan ↑ atau ↓. Spasi pada papan untuk jeda.</p><div className="game-status" role="status">Kamu {model.left} : {model.right} Komputer · Tertinggi {state.highScores.pong}{model.over ? model.left >= 5 ? ' · Kamu menang!' : ' · Komputer menang' : session.paused ? ' · Dijeda' : ''}</div><div className="pong-board" role="group" tabIndex={0} data-game-board aria-label={'Pong, skor ' + model.left + ' lawan ' + model.right} data-running={session.running} data-ball={model.x.toFixed(1)}><div className="pong-net" /><img className="pong-paddle" src="/assets/v2/games/pong-paddle.png" alt="" style={{ left: '3.5%', top: model.player / 260 * 100 + '%' }} /><img className="pong-paddle" src="/assets/v2/games/pong-paddle.png" alt="" style={{ right: '3.5%', top: model.computer / 260 * 100 + '%' }} /><img className="pong-ball" src="/assets/v2/games/pong-ball.png" alt="" style={{ left: model.x / 4 + '%', top: model.y / 260 * 100 + '%' }} />{(session.paused || model.over) && <span className="game-overlay">{model.over ? 'PERTANDINGAN SELESAI' : session.started ? 'DIJEDA' : 'SIAP BERMAIN?'}</span>}</div><div className="pong-touch">{[-1,1].map(value => <button key={value} aria-label={value === -1 ? 'Paddle naik' : 'Paddle turun'} onPointerDown={event => { if (session.running) movement.current = value; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerUp={() => { movement.current = 0; }} onPointerCancel={() => { movement.current = 0; }} onLostPointerCapture={() => { movement.current = 0; }}>{value === -1 ? '↑ Naik' : '↓ Turun'}</button>)}</div><Controls session={session} over={model.over} restart={restart} /></>;
}
function TicTacToe({ active }: { active: boolean }) {
  const [board, setBoard] = useState<Mark[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const session = useSession('ttt', active);
  const result = tttResult(board);
  const { state } = useOS();
  function choose(index: number) {
    if (board[index] || result || !session.running) return;
    const next = [...board]; next[index] = turn; setBoard(next);
    const outcome = tttResult(next);
    if (outcome) session.finish(outcome === 'seri' ? 5 : 10); else setTurn(turn === 'X' ? 'O' : 'X');
  }
  function restart() { setBoard(Array(9).fill(null)); setTurn('X'); session.restart(); }
  return <><small>ARKADE / 03</small><h1>Tiga Segaris</h1><p>Dua pemain pada perangkat ini. Susun tiga simbol sebaris. Menang bernilai 10, seri bernilai 5.</p><div className="game-status" role="status">{result ? result === 'seri' ? 'Hasil seri · Skor 5' : result + ' menang · Skor 10' : 'Giliran ' + turn + (session.paused ? ' · Dijeda' : '')} · Tertinggi {state.highScores.ttt}</div><div className="ttt-board">{board.map((mark,index) => <button key={index} disabled={!!mark || !!result || !session.running} aria-label={'Baris ' + (Math.floor(index / 3) + 1) + ', kolom ' + (index % 3 + 1) + ': ' + (mark ?? 'kosong')} data-cell={index} onClick={() => choose(index)}>{mark && <img src={'/assets/v2/games/ttt-' + mark.toLowerCase() + '.png'} alt={mark} />}</button>)}</div><Controls session={session} over={!!result} restart={restart} /></>;
}

import { useEffect, useRef, useState } from 'react';
import { newSnake, snakeStep, newPong, pongStep, tttResult, type Direction, type Mark } from './models';
import { useSession } from './useSession';
import { useOS } from '../core/OSContext';
import { emit } from '../core/events';
import type { GameId } from '../core/store';
import games from '../data/v2/games.json';
import { useLocale } from '../i18n';

export default function Arcade({ active }: { active: boolean }) {
  const { text } = useLocale();
  const [game, setGame] = useState<GameId | null>(null);
  const { state } = useOS();
  if (game) return <div className="v2-panel arcade"><button className="text-back" onClick={() => setGame(null)}>← {text('Back to arcade', 'Kembali ke arkade')}</button>{game === 'snake' ? <Snake active={active} /> : game === 'pong' ? <Pong active={active} /> : <TicTacToe active={active} />}</div>;
  const rules: Record<GameId,string> = { snake: text('Collect fruit and avoid walls and yourself.', 'Ambil buah dan hindari dinding serta tubuh sendiri.'), pong: text('Move the paddle to score five points.', 'Gerakkan paddle untuk meraih lima poin.'), ttt: text('Line up three symbols to win.', 'Susun tiga simbol sebaris untuk menang.') };
  return <div className="v2-panel arcade"><small>{text('ARCADE / THREE GAMES', 'ARKADE / TIGA PERMAINAN')}</small><h1>{text('Take a break?', 'Istirahat sebentar?')}</h1><p>{text('Choose a game. High scores are stored on this device.', 'Pilih permainan. Skor tertinggi tersimpan di perangkat ini.')}</p><div className="arcade-cards">{games.games.map(item => <button key={item.id} onClick={() => setGame(item.id as GameId)}><img src={'/assets/v2/games/' + item.assets[0] + '.png'} alt="" /><h2>{item.id === 'snake' ? text('Pixel Snake', 'Ular Pixel') : item.id === 'ttt' ? text('Tic-Tac-Toe', 'Tiga Segaris') : item.name}</h2><p>{rules[item.id as GameId]}</p><small>{text('High score', 'Skor tertinggi')}: {state.highScores[item.id as GameId]}</small><b>{text('Play →', 'Mainkan →')}</b></button>)}</div></div>;
}
function Controls({ session, over, restart }: { session: ReturnType<typeof useSession>; over: boolean; restart: () => void }) {
  const { text } = useLocale();
  return <div className="game-controls">{!over && <button className="retro-button" onClick={event => { const board = event.currentTarget.closest('.arcade')?.querySelector<HTMLElement>('[data-game-board]'); session.toggle(); board?.focus(); }}>{!session.started ? text('Start game', 'Mulai permainan') : session.paused ? text('Resume', 'Lanjutkan') : text('Pause', 'Jeda')}</button>}<button className="retro-button" onClick={restart}>{text('Restart', 'Mulai ulang')}</button></div>;
}
function Snake({ active }: { active: boolean }) {
  const { text } = useLocale();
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
  return <><small>{text('ARCADE / 01', 'ARKADE / 01')}</small><h1>{text('Pixel Snake', 'Ular Pixel')}</h1><p>{text('Collect fruit. Avoid walls and your own body. Use arrow keys or the controls below. Press Space on the board to pause.', 'Ambil buah. Hindari dinding dan tubuh sendiri. Gunakan tombol panah atau kontrol di bawah. Spasi pada papan untuk jeda.')}</p><div className="game-status" role="status">{text('Score', 'Skor')} {model.score} · {text('Best', 'Tertinggi')} {state.highScores.snake} · {model.over ? text('Game over', 'Permainan selesai') : session.paused ? text('Paused', 'Dijeda') : text('Playing', 'Bermain')}</div><div className="snake-board" role="group" tabIndex={0} data-game-board aria-label={text('Pixel Snake board, score ', 'Papan Ular Pixel, skor ') + model.score} data-running={session.running} data-head={model.body[0].x + ',' + model.body[0].y}>{model.body.map((part, index) => <img key={index} src={'/assets/v2/games/snake-' + (index ? 'body' : 'head') + '.png'} style={{ left: part.x * 5 + '%', top: part.y / 14 * 100 + '%' }} alt="" />)}<img src="/assets/v2/games/apple.png" style={{ left: model.apple.x * 5 + '%', top: model.apple.y / 14 * 100 + '%' }} alt="" />{(session.paused || model.over) && <span className="game-overlay">{model.over ? text('GAME OVER', 'PERMAINAN SELESAI') : session.started ? text('PAUSED', 'DIJEDA') : text('READY TO PLAY?', 'SIAP BERMAIN?')}</span>}</div><div className="dpad" aria-label={text('Pixel Snake controls', 'Kontrol Ular Pixel')}><button onClick={() => changeDirection('up')} aria-label={text('Move up', 'Gerak atas')}>↑</button><button onClick={() => changeDirection('left')} aria-label={text('Move left', 'Gerak kiri')}>←</button><button onClick={() => changeDirection('down')} aria-label={text('Move down', 'Gerak bawah')}>↓</button><button onClick={() => changeDirection('right')} aria-label={text('Move right', 'Gerak kanan')}>→</button></div><Controls session={session} over={model.over} restart={restart} /></>;
}
function Pong({ active }: { active: boolean }) {
  const { text } = useLocale();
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
  return <><small>{text('ARCADE / 02', 'ARKADE / 02')}</small><h1>Retro Pong</h1><p>{text('You are on the left, the computer on the right. First to five points wins. Hold ↑ or ↓. Press Space on the board to pause.', 'Kamu di kiri, komputer di kanan. Pemain pertama yang meraih 5 poin menang. Tahan ↑ atau ↓. Spasi pada papan untuk jeda.')}</p><div className="game-status" role="status">{text('You', 'Kamu')} {model.left} : {model.right} {text('Computer', 'Komputer')} · {text('Best', 'Tertinggi')} {state.highScores.pong}{model.over ? model.left >= 5 ? text(' · You win!', ' · Kamu menang!') : text(' · Computer wins', ' · Komputer menang') : session.paused ? text(' · Paused', ' · Dijeda') : ''}</div><div className="pong-board" role="group" tabIndex={0} data-game-board aria-label={text('Pong, score ', 'Pong, skor ') + model.left + text(' versus ', ' lawan ') + model.right} data-running={session.running} data-ball={model.x.toFixed(1)}><div className="pong-net" /><img className="pong-paddle" src="/assets/v2/games/pong-paddle.png" alt="" style={{ left: '3.5%', top: model.player / 260 * 100 + '%' }} /><img className="pong-paddle" src="/assets/v2/games/pong-paddle.png" alt="" style={{ right: '3.5%', top: model.computer / 260 * 100 + '%' }} /><img className="pong-ball" src="/assets/v2/games/pong-ball.png" alt="" style={{ left: model.x / 4 + '%', top: model.y / 260 * 100 + '%' }} />{(session.paused || model.over) && <span className="game-overlay">{model.over ? text('MATCH OVER', 'PERTANDINGAN SELESAI') : session.started ? text('PAUSED', 'DIJEDA') : text('READY TO PLAY?', 'SIAP BERMAIN?')}</span>}</div><div className="pong-touch">{[-1,1].map(value => <button key={value} aria-label={value === -1 ? text('Paddle up', 'Paddle naik') : text('Paddle down', 'Paddle turun')} onPointerDown={event => { if (session.running) movement.current = value; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerUp={() => { movement.current = 0; }} onPointerCancel={() => { movement.current = 0; }} onLostPointerCapture={() => { movement.current = 0; }}>{value === -1 ? text('↑ Up', '↑ Naik') : text('↓ Down', '↓ Turun')}</button>)}</div><Controls session={session} over={model.over} restart={restart} /></>;
}
function TicTacToe({ active }: { active: boolean }) {
  const { text } = useLocale();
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
  return <><small>{text('ARCADE / 03', 'ARKADE / 03')}</small><h1>{text('Tic-Tac-Toe', 'Tiga Segaris')}</h1><p>{text('Two players on this device. Line up three symbols. A win scores 10; a draw scores 5.', 'Dua pemain pada perangkat ini. Susun tiga simbol sebaris. Menang bernilai 10, seri bernilai 5.')}</p><div className="game-status" role="status">{result ? result === 'seri' ? text('Draw · Score 5', 'Hasil seri · Skor 5') : result + text(' wins · Score 10', ' menang · Skor 10') : text('Turn ', 'Giliran ') + turn + (session.paused ? text(' · Paused', ' · Dijeda') : '')} · {text('Best', 'Tertinggi')} {state.highScores.ttt}</div><div className="ttt-board">{board.map((mark,index) => <button key={index} disabled={!!mark || !!result || !session.running} aria-label={text('Row ', 'Baris ') + (Math.floor(index / 3) + 1) + text(', column ', ', kolom ') + (index % 3 + 1) + ': ' + (mark ?? text('empty', 'kosong'))} data-cell={index} onClick={() => choose(index)}>{mark && <img src={'/assets/v2/games/ttt-' + mark.toLowerCase() + '.png'} alt={mark} />}</button>)}</div><Controls session={session} over={!!result} restart={restart} /></>;
}

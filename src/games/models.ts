export type Point = { x: number; y: number };
export type Direction = 'up' | 'down' | 'left' | 'right';
export type SnakeState = { body: Point[]; direction: Direction; apple: Point; score: number; over: boolean };
const vectors: Record<Direction, Point> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
export const newSnake = (): SnakeState => ({ body: [{ x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }], direction: 'right', apple: { x: 12, y: 7 }, score: 0, over: false });
export function snakeStep(state: SnakeState, input: Direction, random = Math.random): SnakeState {
  if (state.over) return state;
  const previous = vectors[state.direction];
  const requested = vectors[input];
  const direction = previous.x + requested.x === 0 && previous.y + requested.y === 0 ? state.direction : input;
  const delta = vectors[direction];
  const head = { x: state.body[0].x + delta.x, y: state.body[0].y + delta.y };
  const eats = head.x === state.apple.x && head.y === state.apple.y;
  const collisionBody = eats ? state.body : state.body.slice(0, -1);
  if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 14 || collisionBody.some(part => part.x === head.x && part.y === head.y)) return { ...state, direction, over: true };
  const body = [head, ...state.body]; if (!eats) body.pop();
  let apple = state.apple;
  if (eats) {
    const free: Point[] = [];
    for (let y = 0; y < 14; y++) for (let x = 0; x < 20; x++) if (!body.some(part => part.x === x && part.y === y)) free.push({ x, y });
    apple = free[Math.min(free.length - 1, Math.floor(random() * free.length))] ?? head;
  }
  return { body, direction, apple, score: state.score + (eats ? 10 : 0), over: body.length === 280 };
}
export type PongState = { x: number; y: number; vx: number; vy: number; player: number; computer: number; left: number; right: number; over: boolean };
export const newPong = (): PongState => ({ x: 200, y: 130, vx: -175, vy: 100, player: 100, computer: 100, left: 0, right: 0, over: false });
export function pongStep(state: PongState, dt: number, movement: number): PongState {
  if (state.over) return state;
  const next = { ...state };
  const clamp = (value: number) => Math.max(0, Math.min(206, value));
  next.player = clamp(state.player + movement * 250 * dt);
  const target = state.y - 27;
  next.computer = clamp(state.computer + Math.max(-1, Math.min(1, (target - state.computer) / 12)) * 115 * dt);
  next.x += state.vx * dt; next.y += state.vy * dt;
  if (next.y < 4 || next.y > 256) { next.y = Math.max(4, Math.min(256, next.y)); next.vy *= -1; }
  if (next.vx < 0 && next.x <= 27 && next.x >= 10 && next.y >= next.player - 4 && next.y <= next.player + 58) { next.x = 27; next.vx = Math.abs(next.vx) * 1.025; next.vy = (next.y - next.player - 27) * 5; }
  if (next.vx > 0 && next.x >= 373 && next.x <= 390 && next.y >= next.computer - 4 && next.y <= next.computer + 58) { next.x = 373; next.vx = -Math.abs(next.vx) * 1.025; next.vy = (next.y - next.computer - 27) * 5; }
  if (next.x < -6 || next.x > 406) {
    if (next.x < 0) next.right++; else next.left++;
    next.x = 200; next.y = 130; next.vx = next.x < state.x ? -175 : 175; next.vy = next.left % 2 ? 100 : -100;
    next.over = next.left >= 5 || next.right >= 5;
  }
  return next;
}
export type Mark = 'X' | 'O' | null;
export function tttResult(board: Mark[]): 'X' | 'O' | 'seri' | null {
  for (const [a, b, c] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]) if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  return board.every(Boolean) ? 'seri' : null;
}

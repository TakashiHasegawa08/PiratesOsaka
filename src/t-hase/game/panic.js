// 時間は秒。落下速度は1マスにかかる時間。
export const RULES = {
  width: 6, height: 12, match: 4, stageSize: 20,
  points: 10, perfect: 1000, skullInterval: 6,
  fall: 0.72, acceleration: 0.88, fastest: 0.18, soft: 0.042,
  lock: 0.38, resets: 8, toss: 0.28, flash: 0.32, bounce: 0.13,
};
export const SKULL = 5;
const { width: W, height: H } = RULES;
const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const lines = ["なにしてんの", "おしい。", "もういっかい？", "これはそうていがい", "アフロかえして", "むずかしいね"];
const random = n => Math.floor(Math.random() * n);

export function cells({ x, y, dir, types }) {
  const [dx, dy] = directions[dir];
  return [{ x, y, type: types[0] }, { x: x + dx, y: y + dy, type: types[1] }];
}

function neighbors(i) {
  const result = [];
  if (i % W) result.push(i - 1);
  if (i % W < W - 1) result.push(i + 1);
  if (i >= W) result.push(i - W);
  if (i < W * (H - 1)) result.push(i + W);
  return result;
}

export function matches(board) {
  const seen = new Set();
  const clear = new Set();
  board.forEach((type, start) => {
    if (type === null || type === SKULL || seen.has(start)) return;
    const group = [start];
    seen.add(start);
    for (let n = 0; n < group.length; n++) {
      for (const i of neighbors(group[n])) {
        if (board[i] === type && !seen.has(i)) {
          group.push(i);
          seen.add(i);
        }
      }
    }
    if (group.length >= RULES.match) {
      for (const i of group) {
        clear.add(i);
        for (const j of neighbors(i)) if (board[j] === SKULL) clear.add(j);
      }
    }
  });
  return clear;
}

export class Panic {
  constructor(high = 0, save = () => {}) {
    this.high = high;
    this.save = save;
    this.phase = "title";
    this.time = 0;
    this.paused = false;
  }

  start() {
    this.board = Array(W * H).fill(null);
    this.stage = 1;
    this.cleared = this.score = this.best = this.time = this.skullTurn = 0;
    this.paused = this.record = false;
    this.notice = this.burst = null;
    this.drops = new Map();
    this.clear = new Set();
    this.next = this.pair();
    this.spawn();
  }

  pair() {
    const colors = this.stage === 1 ? 4 : 5;
    const pair = [random(colors), random(colors)];
    if (this.stage >= 3 && ++this.skullTurn % RULES.skullInterval === 0) pair[random(2)] = SKULL;
    return pair;
  }

  phaseTo(phase) {
    this.phase = phase;
    this.elapsed = 0;
  }

  get playing() {
    return this.phase !== "title" && this.phase !== "over";
  }

  get danger() {
    return this.board.slice(0, W * 3).some(type => type !== null);
  }

  spawn() {
    if (this.board[2] !== null) return this.finish();
    this.piece = { x: 2, y: 0, dir: 0, types: this.next };
    this.next = this.pair();
    this.chain = this.fallTime = this.lockTime = this.resets = 0;
    this.phaseTo("toss");
  }

  finish() {
    this.piece = null;
    this.line = lines[random(lines.length)];
    this.phaseTo("over");
  }

  fits(piece) {
    return cells(piece).every(({ x, y }) =>
      x >= 0 && x < W && y < H && (y === -1 || this.board[y * W + x] === null)
    );
  }

  down() {
    return { ...this.piece, y: this.piece.y + 1 };
  }

  action(key) {
    if (this.paused || !["fall", "toss"].includes(this.phase)) return;
    // 早い入力でも投げ終わりを待たせない。
    if (this.phase === "toss") this.enter();
    const p = this.piece;
    if (key === "drop") {
      while (this.fits(this.down())) p.y++;
      this.land();
      return;
    }
    if (key === "down") {
      if (this.fits(this.down())) p.y++;
      this.fallTime = 0;
      return;
    }
    const turn = key === "cw" || key === "ccw";
    const dir = turn ? (p.dir + (key === "cw" ? 1 : 3)) % 4 : p.dir;
    const kicks = turn ? [[0, 0], [-directions[dir][0], -directions[dir][1]]] : [[key === "left" ? -1 : 1, 0]];
    for (const [dx, dy] of kicks) {
      const next = { ...p, dir, x: p.x + dx, y: p.y + dy };
      if (!this.fits(next)) continue;
      if (!this.fits(this.down()) && this.resets < RULES.resets) {
        this.lockTime = 0;
        this.resets++;
      }
      this.piece = next;
      return;
    }
  }

  enter() {
    if (this.fits(this.down())) this.piece.y++;
    this.phaseTo("fall");
  }

  land() {
    const pair = cells(this.piece);
    if (pair.some(c => c.y < 0)) return this.finish();
    const landed = pair.map(c => c.y * W + c.x);
    pair.forEach((c, i) => { this.board[landed[i]] = c.type; });
    this.piece = null;
    this.settle(landed);
  }

  // 盤面は先に詰め、各マスの移動距離を描画用に保持する。
  settle(landed = []) {
    this.drops.clear();
    this.wait = RULES.bounce;
    for (let x = 0; x < W; x++) {
      let dest = (H - 1) * W + x;
      for (let i = dest; i >= 0; i -= W) {
        if (this.board[i] === null) continue;
        const distance = (dest - i) / W;
        if (distance || landed.includes(i)) {
          const duration = Math.sqrt(distance) * 0.095;
          this.drops.set(dest, { distance, duration });
          this.wait = Math.max(this.wait, duration + RULES.bounce);
        }
        if (distance) {
          this.board[dest] = this.board[i];
          this.board[i] = null;
        }
        dest -= W;
      }
    }
    this.phaseTo("settle");
  }

  check() {
    this.clear = matches(this.board);
    if (!this.clear.size) return this.spawn();
    this.chain++;
    this.best = Math.max(this.best, this.chain);
    this.phaseTo("flash");
  }

  erase() {
    const removed = [];
    for (const i of this.clear) {
      removed.push({ x: i % W, y: Math.floor(i / W), type: this.board[i] });
      this.board[i] = null;
    }
    this.burst = { time: this.time, removed };
    this.clear.clear();
    const perfect = this.board.every(type => type === null);
    const points = removed.length * RULES.points * 2 ** (this.chain - 1) + (perfect ? RULES.perfect : 0);
    this.score += points;
    if (this.score > this.high) {
      this.record = true;
      this.high = this.score;
      this.save(this.high);
    }
    this.cleared += removed.length;
    const stage = 1 + Math.floor(this.cleared / RULES.stageSize);
    this.notice = { time: this.time, chain: this.chain, points, perfect, levelUp: stage > this.stage };
    this.stage = stage;
    this.settle();
  }

  tick(dt, soft) {
    if (this.paused) return;
    this.time += dt;
    if (this.phase === "title") return;
    this.elapsed += dt;
    switch (this.phase) {
      case "toss":
        if (this.elapsed >= RULES.toss) this.enter();
        break;
      case "fall": {
        const speed = soft ? RULES.soft : Math.max(RULES.fastest, RULES.fall * RULES.acceleration ** (this.stage - 1));
        if (this.fits(this.down())) {
          this.fallTime += dt;
          if (this.fallTime >= speed) {
            this.piece.y++;
            this.fallTime %= speed;
          }
        } else {
          this.fallTime = 0;
          this.lockTime += dt;
          if (this.lockTime >= RULES.lock) this.land();
        }
        break;
      }
      case "settle":
        if (this.elapsed >= this.wait) this.check();
        break;
      case "flash":
        if (this.elapsed >= RULES.flash) this.erase();
        break;
    }
  }
}

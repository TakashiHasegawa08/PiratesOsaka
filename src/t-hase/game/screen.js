import { RULES, cells } from "./panic";
import { colors, creature } from "./creatures";
import { thase } from "./thase";
import { label, drawLogo, frame, star, white, navy, cyan, pink, yellow } from "./pixels";

const X = 20, Y = 23, TILE = 16;
const W = RULES.width * TILE, H = RULES.height * TILE;
const backgrounds = [navy, "#0f0330", "#031634", "#21052f", "#05153c"];
const stars = [[25,23],[222,23],[11,49],[15,103],[39,95],[210,96],[229,110],[32,166],[217,162],[200,178],[48,191],[16,182],[221,191],[31,210]];
const cast = [[40,105,25],[68,83,28],[113,81,24],[174,126,23],[155,91,25],[56,137,20]];
const pad = (n, size = 6) => String(n).padStart(size, "0");

function fill(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function sky(ctx, time) {
  stars.forEach(([x, y], i) => {
    const size = [0, 1, 4, 5, 7, 9].includes(i) ? 3 : 0;
    star(ctx, x, y, size, Math.sin(time * 3 + i) > -0.7 ? white : "#a28add");
  });
}

function title(ctx, t) {
  sky(ctx, t);
  drawLogo(ctx);
  const sleep = t > 15;
  thase(ctx, 116, 105, t, { title: true, sleep });
  if (sleep) {
    const z = Math.floor(t * 2) % 4;
    for (let i = 0; i < z; i++) label(ctx, "Z", 141 + 6 * i, 137 - 10 * i, white, 6 + i);
  }
  cast.forEach(([x, y, size], i) => {
    const phase = t * 2.3 - i * 1.4;
    creature(ctx, i, x + Math.round(Math.cos(phase)), y + Math.round(Math.sin(phase) * 2), t, size);
  });
  // ジャグリングの軌跡
  for (const [x, y, dx, dy] of [[46,132,1,4],[60,108,4,-3],[98,90,5,-1],[142,94,4,2],[177,116,2,4]]) {
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 8; j++) {
        const px = x + Math.round((j * dx + i * dy * 3) / 4);
        const py = y + Math.round((j * dy - i * dx * 3) / 4);
        fill(ctx, px, py, 1, 1, white);
      }
    }
  }
  label(ctx, "> PUSH START", 120, 223, t % 1.35 < 1 ? white : "#9779d8", 11, 10, "center");
}

function rail(ctx, x, y, w, h, danger) {
  const [edge, base, shadow] = danger ? ["#ff9996", "#e33270", "#94265b"] : ["#c4a2ff", "#7153ea", "#45209e"];
  fill(ctx, x, y, w, h, shadow);
  fill(ctx, x, y, w - 1, h - 1, base);
  fill(ctx, x, y, w, 1, edge);
  fill(ctx, x, y, 1, h, edge);
  fill(ctx, x + 1, y + 1, w - 2, 1, "#fff3ff42");
  for (const dx of [2, w - 4]) {
    for (const dy of [2, h - 4]) {
      fill(ctx, x + dx, y + dy, 2, 2, shadow);
      fill(ctx, x + dx, y + dy, 1, 1, navy);
      fill(ctx, x + dx + 1, y + dy + 1, 1, 1, white);
    }
  }
}

function field(ctx, game) {
  const danger = game.danger;
  for (const x of [X - 11, X + W + 1]) {
    for (let i = 0; i < 10; i++) rail(ctx, x, Y - 10 + 21 * i, 10, 20, danger);
  }
  for (const y of [Y - 10, Y + H]) {
    for (let i = 0; i < 3; i++) rail(ctx, X + 32 * i, y, 31, 8, danger);
  }
  fill(ctx, X, Y - 1, W, H, "#040327");
  const grid = danger ? "#76103c" : "#351784";
  for (let x = X; x <= X + W; x += TILE) fill(ctx, x, Y - 1, 1, H, grid);
  for (let y = Y - 1; y < Y + H; y += TILE) fill(ctx, X, y, W, 1, grid);
  ctx.save();
  ctx.beginPath();
  ctx.rect(X - 2, Y - 2, W + 5, H + 3);
  ctx.clip();
  game.board.forEach((type, i) => {
    if (type === null) return;
    const x = X + i % RULES.width * TILE;
    let y = Y + Math.floor(i / RULES.width) * TILE;
    let squash = 0;
    const drop = game.phase === "settle" && game.drops.get(i);
    if (drop) {
      const age = game.elapsed - drop.duration;
      if (age < 0) y -= Math.round(TILE * drop.distance * (1 - (game.elapsed / drop.duration) ** 2));
      else if (age < RULES.bounce) squash = age < 0.07 ? 4 : -1;
    }
    const flash = game.clear.has(i);
    if (flash) {
      fill(ctx, x, y, TILE, TILE, game.elapsed < 0.16 ? "#742994" : "#b83d80");
      star(ctx, x + 2, y + 3, 2);
    }
    creature(ctx, type, x, y, game.time, TILE, squash, flash);
  });
  if (game.phase === "fall") {
    const pair = cells(game.piece);
    const [a, b] = pair;
    frame(ctx, X + Math.min(a.x, b.x) * TILE - 2, Y + Math.min(a.y, b.y) * TILE - 2,
      (a.x === b.x ? 16 : 32) + 4, (a.y === b.y ? 16 : 32) + 4, cyan);
    pair.forEach(c => creature(ctx, c.type, X + c.x * TILE, Y + c.y * TILE, game.time));
  }
  ctx.restore();
}

function portrait(ctx, game) {
  const toss = game.phase === "toss" ? game.elapsed / RULES.toss : 0;
  const over = game.phase === "over";
  const chain = game.notice && game.time - game.notice.time < 0.88 ? game.notice.chain : 0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(132, 4, 103, 101);
  ctx.clip();
  thase(ctx, 204, 18, game.time, { toss, chain: over ? 0 : chain, danger: game.danger, over: over ? game.elapsed + 0.001 : 0 });
  ctx.restore();
  if (!over && !chain && game.phase !== "toss") {
    const y = 40 + Math.round(Math.sin(game.time * 4) * 2);
    creature(ctx, game.next[0], 144, y, game.time, 21);
    star(ctx, 169, y - 3, 2);
    for (let i = 0; i < 7; i++) {
      const dx = Math.floor((6 - i) ** 2 / 10);
      fill(ctx, 141 + dx, y + 22 + i, 1, 1, white);
      fill(ctx, 144 + dx, y + 23 + i, 1, 1, white);
    }
  }
  if (game.phase === "toss") {
    const p = Math.max(0, (toss - 0.18) / 0.82);
    const x = Math.round(151 - p * 99);
    const y = Math.round(54 - p * 15 - 27 * Math.sin(Math.PI * p));
    game.piece.types.forEach((type, i) => creature(ctx, type, x, y - i * 16, game.time));
    if (!p) {
      star(ctx, 145, 42, 2);
      star(ctx, 169, 32, 3);
    }
  }
}

function stats(ctx, game) {
  frame(ctx, 132, 108, 102, 34);
  label(ctx, "NEXT", 138, 120, white, 8, 9);
  frame(ctx, 173, 111, 59, 28);
  game.next.forEach((type, i) => creature(ctx, type, 181 + i * 24, 116, game.time, 18));
  const rows = [["SCORE", pad(game.score)], ["HI", pad(game.high)], ["STAGE", pad(game.stage, 2)]];
  rows.forEach(([key, value], i) => {
    const y = 148 + i * 25;
    const up = i === 2 && game.notice?.levelUp && game.time - game.notice.time < 1;
    frame(ctx, 132, y, 102, 21, up ? yellow : cyan);
    label(ctx, key, 138, y + 6, white, 6, 8);
    label(ctx, value, 228, y + 6, up ? yellow : white, value.length > 6 ? 7 : 8, 9, "right");
  });
}

function effects(ctx, game) {
  const { burst, notice } = game;
  if (!notice) return;
  const age = game.time - notice.time;
  if (age < 0.38) {
    burst.removed.forEach(({ x, y, type }, i) => {
      for (let j = 0; j < 10; j++) {
        const a = j * Math.PI / 5 + i;
        const r = 4 + age * (33 + j * 4);
        const px = X + x * TILE + 8 + Math.round(Math.cos(a) * r);
        const py = Y + y * TILE + 8 + Math.round(Math.sin(a) * r - age * 24 + age * age * 130);
        const size = age < 0.2 ? 2 : 1;
        if (px > 4 && py < 234) fill(ctx, px, py, size, size, j % 3 ? colors[type] : white);
      }
    });
  }
  if (age > 0.87) return;
  const { chain, points, perfect, levelUp } = notice;
  const text = chain >= 4 ? "PANIC!!!" : chain === 3 ? "3 CHAIN!!" : chain === 2 ? "2 CHAIN!" : "";
  const rows = [text, perfect && "PERFECT!", levelUp && "STAGE UP!", "+" + points].filter(Boolean);
  rows.forEach((line, i) => {
    const y = 118 + i * 13 - Math.round(age * 19);
    const color = line === "PANIC!!!" ? pink : line[0] === "+" ? white : yellow;
    const step = line[0] === "+" ? 7 : 9;
    for (const [dx, dy] of [[0,2],[0,-1],[-1,0],[1,0]]) label(ctx, line, 68 + dx, y + dy, navy, step, 10, "center");
    label(ctx, line, 68, y, color, step, 10, "center");
  });
}

let quote;
function speech(ctx, text) {
  if (quote?.text !== text) {
    const canvas = document.createElement("canvas");
    canvas.width = 132;
    canvas.height = 18;
    const pen = canvas.getContext("2d");
    pen.font = "bold 13px sans-serif";
    pen.textAlign = "center";
    pen.fillStyle = white;
    pen.fillText(text, 66, 14);
    const pixels = pen.getImageData(0, 0, 132, 18);
    for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = pixels.data[i] >= 100 ? 255 : 0;
    pen.putImageData(pixels, 0, 0);
    quote = { text, canvas };
  }
  ctx.drawImage(quote.canvas, 15, 79);
}

function gameOver(ctx, game) {
  sky(ctx, game.time);
  portrait(ctx, game);
  label(ctx, "GAME", 80, 21, pink, 21, 21, "center");
  label(ctx, "OVER", 80, 46, pink, 21, 21, "center");
  label(ctx, "GAME", 80, 18, yellow, 21, 21, "center");
  label(ctx, "OVER", 80, 43, yellow, 21, 21, "center");
  fill(ctx, 11, 74, 140, 27, navy);
  frame(ctx, 11, 74, 140, 27, white);
  speech(ctx, game.line);
  fill(ctx, 18, 108, 204, 79, navy);
  frame(ctx, 18, 108, 204, 79);
  const rows = [["SCORE", pad(game.score)], ["HI", pad(game.high)], ["MAX CHAIN", pad(game.best, 2)], ["STAGE", pad(game.stage, 2)]];
  rows.forEach(([key, value], i) => {
    label(ctx, key, 31, 118 + i * 15);
    label(ctx, value, 209, 118 + i * 15, i ? white : yellow, 8, 9, "right");
  });
  if (game.record) {
    fill(ctx, 66, 179, 108, 12, navy);
    label(ctx, "NEW RECORD!!", 120, 181, pink, 8, 9, "center");
  }
  frame(ctx, 13, 197, 102, 31, yellow);
  frame(ctx, 125, 197, 102, 31);
  label(ctx, "> RETRY", 64, 207, yellow, 10, 10, "center");
  label(ctx, "TITLE", 176, 207, white, 10, 10, "center");
}

export function draw(ctx, game) {
  ctx.imageSmoothingEnabled = false;
  fill(ctx, 0, 0, 240, 240, backgrounds[((game.playing ? game.stage : 1) - 1) % backgrounds.length]);
  frame(ctx, 3, 3, 234, 234, "#4419ae", 1);
  frame(ctx, 1, 1, 238, 238);
  if (game.phase === "title") return title(ctx, game.time);
  if (game.phase === "over") return gameOver(ctx, game);
  field(ctx, game);
  stats(ctx, game);
  portrait(ctx, game);
  effects(ctx, game);
  if (game.paused) {
    fill(ctx, 4, 4, 232, 232, "#01011bcd");
    fill(ctx, 37, 86, 166, 68, navy);
    frame(ctx, 37, 86, 166, 68);
    label(ctx, "PAUSE", 120, 99, yellow, 15, 15, "center");
    label(ctx, "> RESUME", 120, 128, white, 10, 10, "center");
  }
}

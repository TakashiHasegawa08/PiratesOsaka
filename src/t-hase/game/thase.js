// 頭の中心を原点にして、タイトルは右向き、プレイ時は左向きに描く。
const ink = "#090622", violet = "#502166", light = "#9851bb", lilac = "#d28be7";
const dark = "#27133f", suit = "#381649", blue = "#36ecff";
const skin = "#ffd0ab", shade = "#f39276", steel = "#6965a8";

export function thase(ctx, x, y, time, { title = false, sleep = false, toss = 0, chain = 0, danger = false, over = 0 } = {}) {
  const dance = chain >= 4 ? Math.round(Math.sin(time * 19)) : 0;
  const bob = sleep ? 3 : Math.round(Math.sin(time * 3)) + Math.abs(dance) * 2;
  const lift = Math.round(10 * Math.sin(Math.PI * toss));
  ctx.save();
  ctx.translate(x, y);
  if (!title) ctx.scale(-1, 1);

  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function oval(x, y, rx, ry, color) {
    for (let i = -ry; i <= ry; i++) {
      const w = Math.round(rx * Math.sqrt(1 - (i / (ry + 0.2)) ** 2));
      box(x - w, y + i, w * 2 + 1, 1, color);
    }
  }

  function stroke(x, y, endX, endY, width, color) {
    const n = Math.max(1, Math.abs(endX - x), Math.abs(endY - y));
    const offset = Math.floor(width / 2);
    for (let i = 0; i <= n; i++) {
      box(Math.round(x + (endX - x) * i / n) - offset, Math.round(y + (endY - y) * i / n) - offset, width, width, color);
    }
  }

  function limb(x, y, endX, endY, width) {
    stroke(x, y, endX, endY, width + 2, ink);
    stroke(x, y, endX, endY, width, light);
    stroke(x, y + 1, endX, endY + 1, width - 1, violet);
    stroke(x, y + 2, endX, endY + 2, width - 3, dark);
  }

  function boot(bx, by) {
    box(bx - 4, by, 9, 10, ink);
    box(bx - 3, by, 7, 10, violet);
    box(bx - 3, by, 2, 8, light);
    box(bx - 5, by, 11, 4, dark);
    box(bx - 5, by, 10, 2, light);
    box(bx - 5, by + 8, 15, 5, dark);
    box(bx + 2, by + 8, 7, 2, light);
    box(bx - 5, by + 12, 16, 2, light);
    box(bx - 4, by + 12, 5, 1, lilac);
  }

  function arm(side, elbow, wrist, wy, fist) {
    ctx.save();
    ctx.scale(side, 1);
    limb(13, 60, 23, elbow, 6);
    limb(23, elbow, wrist, wy, 5);
    for (let i = 0; i < 3; i++) {
      const px = 9 + 3 * i, py = 56 + i + (i === 2 ? 1 : 0);
      stroke(px, py, px - 1, py + 3, 4, ink);
      stroke(px, py, px - 1, py + 3, 3, light);
      box(px - 1, py - 1, 3, 1, lilac);
      box(px - 2, py + 3, 3, 1, violet);
    }
    ctx.translate(wrist, wy);
    stroke(-2, -2, 2, 2, 4, ink);
    stroke(-2, -2, 2, 2, 3, light);
    box(-3, -3, 2, 2, lilac);
    if (fist) {
      box(-2, -11, 9, 8, shade);
      box(-2, -11, 8, 6, skin);
      box(-3, -8, 5, 4, skin);
      for (let i = 0; i < 3; i++) box(i * 2, -12, 1, 3, shade);
    } else {
      box(2, -5, 5, 5, shade);
      box(2, -6, 9, 5, skin);
      box(5, -5, 10, 3, skin);
      box(6, -8, 3, 4, skin);
      box(8, -10, 3, 3, skin);
      box(13, -5, 4, 2, skin);
      box(16, -7, 3, 3, skin);
      box(19, -9, 2, 3, skin);
      box(12, -7, 3, 1, skin);
      box(15, -9, 2, 2, skin);
      box(12, -4, 2, 1, shade);
    }
    ctx.restore();
  }

  if (title) {
    limb(9, 83, -12, 96, 8);
    stroke(4, 82, -10, 92, 2, blue);
    limb(-12, 96, -30, 107, 6);
    limb(14, 83, 37, 83, 9);
    limb(38, 85, 28, 104, 7);
    for (const [kx, ky] of [[-12, 96], [38, 85]]) {
      oval(kx, ky, 5, 5, ink);
      oval(kx, ky, 4, 4, light);
      box(kx - 3, ky - 2, 6, 2, lilac);
      box(kx - 3, ky + 1, 7, 2, violet);
    }
    boot(29, 102);
    ctx.save();
    ctx.translate(-25, 0);
    ctx.scale(-1, 1);
    boot(6, 103);
    ctx.restore();
    oval(9, 83, 10, 5, suit);
  }

  ctx.translate(dance * 2, bob);
  if (title) {
    arm(-1, 71, 32, 66 - bob, false);
  } else {
    limb(-12, 59, -21 - dance * 6, 70, 6);
    limb(-21 - dance * 6, 70, -25 - dance * 8, 87, 6);
    for (let i = 0; i < 3; i++) {
      stroke(-10 - i * 3, 56 + 2 * i, -8 - i * 3, 59 + 2 * i, 4, ink);
      stroke(-10 - i * 3, 56 + 2 * i, -8 - i * 3, 59 + 2 * i, 3, light);
      box(-11 - i * 3, 55 + 2 * i, 2, 2, lilac);
    }
  }
  const fist = chain === 2 || dance === 1;
  arm(1, (title ? 67 : 72) - lift - dance * 4, title ? 38 : 36 + Math.floor(lift / 2), (title ? 55 : 64) - lift - (fist ? 10 : 0), fist);

  // ジャケット、襟、胸のランプ
  box(1, 48, 10, 11, shade);
  box(4, 50, 7, 8, skin);
  for (let i = 0; i < 25; i++) {
    const left = Math.min(-9 + Math.floor(i / 3), -3);
    box(left, 56 + i, 17 - left, 1, ink);
    box(left + 1, 56 + i, 15 - left, 1, suit);
    box(left + 1, 56 + i, 2, 1, violet);
    box(13, 56 + i, 3, 1, dark);
  }
  box(-2, 54, 15, 5, ink);
  box(-1, 55, 13, 3, light);
  box(-1, 56, 12, 2, violet);
  stroke(7, 55, 10, 60, 2, lilac);
  box(9, 59, 2, 21, light);
  box(10, 59, 1, 21, lilac);
  stroke(-4, 66, 4, 72, 2, blue);
  box(3, 72, 2, 8, blue);
  box(12, 62, 6, 4, blue);
  box(12, 62, 6, 1, "#bcffff");
  stroke(16, 69, 14, 73, 2, blue);
  box(13, 73, 2, 7, blue);
  if (!title) {
    box(-3, 79, 19, 10, suit);
    box(3, 79, 2, 10, blue);
    box(10, 79, 1, 10, lilac);
    box(13, 79, 2, 10, blue);
  } else {
    box(-3, 79, 21, 4, ink);
    box(-3, 79, 20, 2, light);
    box(7, 78, 9, 5, ink);
    box(8, 79, 7, 3, "#c1c5ee");
  }

  if (sleep) ctx.translate(2, 3);
  if (over < 0.62) {
    ctx.save();
    if (over) ctx.translate(Math.round(over * 54), -Math.round(over * 220));
    const curls = [[-21, 37], [-24, 30], [-24, 22], [-22, 14], [-16, 9], [-9, 5], [-1, 3], [7, 4], [14, 7], [20, 12], [24, 19], [24, 26], [20, 32], [14, 38], [6, 42], [-4, 44], [-13, 42]];
    oval(0, 24, 26, 23, "#673019");
    for (const [cx, cy] of curls) oval(cx, cy, 5, 5, cy > 29 ? "#48201b" : "#ce6827");
    for (const [cx, cy] of curls) oval(cx, cy + 1, 4, 4, cy > 29 ? "#48201b" : "#793616");
    oval(0, 25, 25, 19, "#6e2e15");
    for (let i = 1; i < 11; i++) {
      const [cx, cy] = curls[i];
      oval(cx, cy, 5, 5, "#592113");
      oval(cx, cy - 1, 5, 4, "#813914");
    }
    for (let i = 1; i < 11; i++) {
      const [cx, cy] = curls[i];
      box(cx - 3, cy - 2, 2, 2, "#a74d1d");
      box(cx - 2, cy - 3, 4, 1, "#b65421");
    }
    ctx.restore();
  }

  oval(6, 34, 13, 16, ink);
  oval(6, 34, 12, 15, skin);
  box(-3, 31, 20, 17, ink);
  box(-2, 32, 18, 16, shade);
  box(0, 36, 16, 13, skin);
  box(1, 48, 14, 3, ink);
  box(3, 51, 10, 2, ink);
  box(1, 47, 13, 3, skin);
  box(4, 50, 8, 2, skin);
  box(7, 46, 5, 1, ink);
  if (!over) {
    oval(4, 25, 15, 7, "#602713");
    for (let i = -6; i <= 16; i += 5) oval(i, 28, 3, 3, "#7b3316");
  }
  // ヘッドバンドとイヤーパッド
  const band = [[-15, 37], [-15, 26], [-12, 19], [-7, 15], [0, 13], [8, 13], [14, 15], [19, 20], [21, 27], [21, 34]];
  for (const [w, c] of [[5, ink], [3, "#2a2351"], [1, steel]]) {
    for (let i = 1; i < band.length; i++) stroke(...band[i - 1], ...band[i], w, c);
  }
  oval(-10, 39, 7, 8, ink);
  oval(-10, 39, 5, 7, "#312459");
  oval(-12, 38, 3, 5, steel);
  box(-13, 35, 2, 5, "#bc98ec");
  box(-9, 34, 1, 10, ink);
  box(-13, 42, 4, 1, "#f16ab4");
  box(17, 32, 5, 8, ink);
  box(19, 33, 2, 5, steel);

  const shine = chain === 3;
  box(-7, 29, 27, 10, ink);
  box(-5, 28, 23, 1, ink);
  box(-5, 30, 23, 2, shine ? "#fff" : "#f5009e");
  box(-5, 32, 23, 2, shine ? "#fff" : "#ff53c8");
  box(-4, 34, 22, 2, shine ? "#fff" : "#ffacea");
  box(-4, 36, 21, 2, "#fff5fc");
  box(-2, 31, 10, 1, "#ff9bea");
  box(0, 35, 5, 1, "#fff");
  stroke(10, 35, 13, 42, 3, ink);
  box(9, 42, 5, 2, ink);
  stroke(10, 36, 12, 41, 1, skin);
  box(9, 39, 3, 3, skin);
  box(7, 42, 3, 1, shade);
  if (shine) {
    box(-10, 33, 36, 1, "#ffffff");
    box(17, 26, 1, 14, "#ffffff");
    box(15, 31, 5, 5, "#ffffff");
  }
  if (danger && !over) {
    const dy = 31 + Math.floor(time * 15 % 16);
    box(-20, dy, 1, 4, blue);
    box(-21, dy + 3, 3, 3, blue);
    box(-21, dy + 3, 1, 2, "#fff");
  }
  ctx.restore();
}

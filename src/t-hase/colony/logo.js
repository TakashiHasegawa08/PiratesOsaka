// 冒頭の T.HASE ロゴ（2D キャンバス）
//   開いた直後：輪郭を線で素早く描く → 左から塗りが入る → ピンクのドットが弾んで入る（ここまではベクターで描く）
//   スクロール：粒が中心から四方八方へ散って消える
const PATH =
  "M378.9,120.9V73.4h33.7v-13h-33.7V13.7h42.5v-0.4V0H0v13.7h30.1v120.5h15.3V13.7h71.3v120.5h15.3V74.4h37.7v59.9h15.3V13.7h42.5l-27.5,120.5H215l12.4-59.9H250l12.4,59.9h15.1L250.7,13.7h45c-3.7,5.7-5.8,12.6-5.8,20.3c0,17.3,14.5,29.9,25.3,37.3c10.6,8,17.7,15.5,17.7,27.9c0,13.6-8.4,22.7-22.5,22.7c-6.6,0-14.7-2.4-19.1-5.4l-3.4,13.2c3.8,2.8,13.3,5.8,22.5,5.8c21.5,0,37.7-14.5,37.7-37.7c0-14.9-7.2-27.3-23.3-38.7C312,50,305.1,44.8,305.1,31.5c0-7.8,5.8-17.5,12.5-17.7h45.9v120.5h53.6v-13.3H378.9z M169.7,60.4h-37.7V13.7h37.7V60.4z";
const LOGO_W = 421.4;
const LOGO_H = 135.5;
const DOT = [88.6, 122.6, 11.6];

export const LOGO_SCATTER_END = 0.13; // スクロールの進み具合がここまでで散りきる

// 出現のタイミング（ms）
const LINE_MS = 520;
const FILL_FROM = 380;
const FILL_MS = 300;
const DOT_FROM = 700;
const SWAP = 0.3; // 散り具合がここまでの間に、ベクターのロゴから粒へ入れかえる

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function createLogo(canvas) {
  const ctx = canvas.getContext("2d");
  const path = new Path2D(PATH);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 1;
  let H = 1;
  let box = { s: 1, ox: 0, oy: 0, w: 1 };
  let parts = [];
  let start = performance.now() + 150;

  function resize(w, h) {
    W = w;
    H = h;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const lw = Math.min(w * 0.3, 300);
    const s = lw / LOGO_W;
    box = { s, ox: (w - lw) / 2, oy: (h - LOGO_H * s) / 2, w: lw };

    // ロゴを裏で描いて、粒を置く点を拾う（ドットは赤で描いて区別する）
    const off = document.createElement("canvas");
    off.width = w * dpr;
    off.height = h * dpr;
    const oc = off.getContext("2d");
    oc.setTransform(s * dpr, 0, 0, s * dpr, box.ox * dpr, box.oy * dpr);
    oc.fillStyle = "#fff";
    oc.fill(path);
    oc.fillStyle = "#f00";
    oc.beginPath();
    oc.arc(DOT[0], DOT[1], DOT[2], 0, Math.PI * 2);
    oc.fill();
    const data = oc.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(1, Math.round(dpr));
    const cx = w / 2;
    const cy = h / 2;
    parts = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        const i = (y * off.width + x) * 4;
        if (data[i + 3] <= 110) continue;
        const px = x / dpr;
        const py = y / dpr;
        const ang = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 1.4;
        const dist = (0.5 + Math.random()) * Math.max(w, h) * 0.75;
        parts.push({
          x: px,
          y: py,
          pink: data[i + 1] < 80,
          dx: Math.cos(ang) * dist,
          dy: Math.sin(ang) * dist,
          d: Math.random() * 0.35,
          f: (px - box.ox) / lw, // 左から満たすための位置
          c: Math.random(),
        });
      }
    }
  }

  function replay() {
    start = performance.now() + 100;
  }

  function draw(p, now, reduced) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const k = clamp(p / LOGO_SCATTER_END);
    if (k >= 1) return;
    const el = reduced ? 10000 : now - start;
    if (el <= 0) return;
    const lt = easeInOut(clamp(el / LINE_MS));
    const ft = clamp((el - FILL_FROM) / FILL_MS);
    const dt = clamp((el - DOT_FROM) / 260);

    // 1. 輪郭の線
    if (ft < 1 && k === 0) {
      ctx.save();
      ctx.setTransform(box.s * dpr, 0, 0, box.s * dpr, box.ox * dpr, box.oy * dpr);
      const L = 3200;
      ctx.setLineDash([L, L]);
      ctx.lineDashOffset = L * (1 - lt);
      ctx.strokeStyle = "#ededea";
      ctx.globalAlpha = 1 - ft;
      ctx.lineWidth = 1.4 / box.s;
      ctx.stroke(path);
      ctx.restore();
    }
    if (ft <= 0) return;

    // 2. 止まっている間は、ロゴをベクターのまま描く（斜めの線もなめらか）
    //    左から右へ塗りが入り、ピンクのドットが弾んで入る
    //    散り始め（先頭に戻ってきたときも）は、ベクターのロゴを残したまま粒へ入れかえる
    //    → 粒のギザギザしたロゴが見えないように
    const vA = k === 0 ? 1 : 1 - clamp(k / SWAP);
    if (vA > 0) {
      ctx.save();
      ctx.globalAlpha = vA;
      ctx.setTransform(box.s * dpr, 0, 0, box.s * dpr, box.ox * dpr, box.oy * dpr);
      ctx.beginPath();
      ctx.rect(-2, -2, (LOGO_W + 4) * easeOut(ft), LOGO_H + 4);
      ctx.clip();
      ctx.fillStyle = "#ededea";
      ctx.fill(path);
      ctx.restore();
      if (dt > 0) {
        const b = dt < 0.6 ? easeOut(dt / 0.6) * 1.35 : 1.35 - ((dt - 0.6) / 0.4) * 0.35;
        ctx.save();
        ctx.setTransform(box.s * dpr, 0, 0, box.s * dpr, box.ox * dpr, box.oy * dpr);
        ctx.fillStyle = "#ff5aa8";
        ctx.beginPath();
        ctx.arc(DOT[0], DOT[1], DOT[2] * b, 0, Math.PI * 2);
        ctx.globalAlpha = Math.min(1, dt * 4) * vA;
        ctx.fill();
        ctx.restore();
      }
      if (k === 0) return;
    }

    // 3. スクロールし始めたら粒に切りかえて、四方八方へ散らす
    const r0 = 0.62;
    for (const q of parts) {
      const t = clamp((k - q.d * 0.6) / (1 - q.d * 0.6));
      const e = easeOut(t);
      const r = t > 0 ? r0 + t * 1.1 : r0;
      if (q.pink) {
        if (dt <= 0) continue;
      }
      let a = (1 - clamp((t - 0.25) / 0.75)) * clamp(k / SWAP);
      if (!q.pink) a *= clamp(ft * 1.6 - q.f * 0.6);
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = q.pink ? "#ff5aa8" : t > 0 && q.c < 0.15 ? "#9fd8ff" : "#ededea";
      ctx.fillRect(q.x + q.dx * e - r, q.y + q.dy * e - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }

  return { resize, draw, replay };
}

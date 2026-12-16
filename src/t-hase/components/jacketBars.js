// Music のモーダル用ビジュアライザー：ジャケットをしっかり見せて、その下にバー（棒グラフ）を並べる
//   ・バー：低音〜高音を 48 本に分け、音の大きさで伸びる。てっぺんの小さなキャップはゆっくり落ちる
//   ・下に薄く反射を映す
//   ・ジャケット：キック（低音の立ち上がり）で少しだけふくらみ、後ろの光が強くなる
//     （stage 要素に CSS 変数 --kick と --level を書きこみ、見た目は CSS 側で付ける）
//   ・止まっている間は、低い波がゆっくり流れる

const BARS = 48;
const F_MIN = 40;
const F_MAX = 14000;

export function createJacketBars(canvas, getAnalyser, stage) {
  const ctx = canvas.getContext("2d");
  let raf = 0;
  let running = false;
  let W = 0;
  let H = 0;
  let dpr = 1;
  let freq = null;
  const level = new Float32Array(BARS); // なめらかにした高さ（0〜1）
  const peak = new Float32Array(BARS); // キャップの位置
  let bassAvg = 0;
  let kick = 0;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };

  // 低音〜高音を、耳の感覚に近い対数の間隔で 48 本に分ける
  const bandOf = (i, sampleRate, binCount) => {
    const f0 = F_MIN * Math.pow(F_MAX / F_MIN, i / BARS);
    const f1 = F_MIN * Math.pow(F_MAX / F_MIN, (i + 1) / BARS);
    const hz = sampleRate / 2 / binCount;
    return [Math.max(1, Math.floor(f0 / hz)), Math.max(2, Math.ceil(f1 / hz))];
  };

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (W === 0) resize();
    const an = getAnalyser();
    const t = now / 1000;

    // 各バーの目標の高さ
    const target = new Float32Array(BARS);
    let bassNow = 0;
    if (an) {
      if (!freq || freq.length !== an.frequencyBinCount) freq = new Uint8Array(an.frequencyBinCount);
      an.getByteFrequencyData(freq);
      const sr = an.context.sampleRate;
      for (let i = 0; i < BARS; i++) {
        const [a, b] = bandOf(i, sr, freq.length);
        let sum = 0;
        let n = 0;
        for (let k = a; k < Math.min(b, freq.length); k++) {
          sum += freq[k];
          n++;
        }
        const v = n ? sum / n / 255 : 0;
        // 下のほうの値は切り捨てて、強弱の差が見えるようにする（高音は値が小さく出るので、切り捨てを少なめに）
        const floor = 0.5 - (i / BARS) * 0.25;
        const w = Math.max(0, (v - floor) / (1 - floor));
        target[i] = Math.min(1, Math.pow(w, 1.25));
      }
      for (let i = 0; i < 6; i++) bassNow += target[i];
      bassNow /= 6;
    }
    // 音がほとんど無いとき（止めている間など）は、低い波をゆっくり流す
    let total = 0;
    for (let i = 0; i < BARS; i++) total += target[i];
    if (total < 0.4) {
      for (let i = 0; i < BARS; i++) target[i] = Math.max(target[i], 0.05 + 0.04 * Math.sin(t * 2 + i * 0.35));
    }

    // 上がるときは速く、下がるときはゆっくり
    for (let i = 0; i < BARS; i++) {
      const k = target[i] > level[i] ? 0.55 : 0.12;
      level[i] += (target[i] - level[i]) * k;
      peak[i] = Math.max(level[i], peak[i] - 0.008);
    }

    // キック：低音が平均より急に大きくなった瞬間
    bassAvg += (bassNow - bassAvg) * 0.06;
    const rise = Math.max(0, bassNow - bassAvg * 1.15);
    kick = Math.max(kick * 0.86, Math.min(1, rise * 4));
    if (stage) {
      stage.style.setProperty("--kick", kick.toFixed(3));
      stage.style.setProperty("--level", Math.min(1, bassAvg * 1.6).toFixed(3));
    }

    // 描く：上の 72% にバー、下の 28% に反射
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const base = H * 0.72;
    const gap = Math.max(2, W / BARS * 0.28);
    const bw = W / BARS - gap;
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "#ff5aa8");
    grad.addColorStop(0.55, "#ffb3d6");
    grad.addColorStop(1, "#9fd8ff");

    for (let i = 0; i < BARS; i++) {
      const x = i * (bw + gap) + gap / 2;
      const h = Math.max(2, level[i] * base * 0.96);
      // 本体
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.fillRect(x, base - h, bw, h);
      // キャップ
      const py = base - Math.max(2, peak[i] * base * 0.96) - 4;
      ctx.fillStyle = "#fff";
      ctx.globalAlpha = 0.9;
      ctx.fillRect(x, py, bw, 2);
      // 反射
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = grad;
      ctx.fillRect(x, base + 3, bw, Math.min(H - base - 3, h * 0.35));
    }
    ctx.globalAlpha = 1;
    // 反射を下に向かって消す
    const fade = ctx.createLinearGradient(0, base, 0, H);
    fade.addColorStop(0, "rgba(0,0,0,0)");
    fade.addColorStop(1, "rgba(0,0,0,1)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = fade;
    ctx.fillRect(0, base, W, H - base);
    ctx.globalCompositeOperation = "source-over";
  };

  window.addEventListener("resize", resize);

  return {
    start() {
      if (running) return;
      running = true;
      resize();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      if (stage) {
        stage.style.setProperty("--kick", "0");
        stage.style.setProperty("--level", "0");
      }
    },
    dispose() {
      this.stop();
      window.removeEventListener("resize", resize);
    },
  };
}

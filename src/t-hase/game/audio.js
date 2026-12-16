// リズムゲームの音まわり
//   ・曲は Web Audio で鳴らす（<audio> より時刻が正確）
//   ・時刻は AudioContext の時計を基準に、画面の更新の間をなめらかに補う
//   ・ミスすると、曲が一瞬こもる
export function createAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx({ latencyHint: "interactive" });
  // iPhone の消音モードでも鳴るように（対応しているブラウザだけ）
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  } catch (e) {
    /* 対応していなければそのまま */
  }
  const out = ctx.createGain();
  out.connect(ctx.destination);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 20000;
  lp.connect(out);

  let buffer = null;
  let src = null;
  let t0 = 0;
  let est = 0; // なめらかにした ctx.currentTime
  let estAt = 0; // そのときの performance.now()

  const latency = () => ctx.outputLatency || ctx.baseLatency || 0;
  // 毎フレーム呼ぶ。実際の時計との差を少しずつ埋める
  const tick = (now) => {
    const raw = ctx.currentTime;
    if (ctx.state !== "running") {
      est = raw;
    } else {
      est += (now - estAt) / 1000;
      const err = raw - est;
      est += Math.abs(err) > 0.06 ? err : err * 0.06;
    }
    estAt = now;
  };
  // いま耳に届いている音の、基準時刻からの秒数。at：performance.now() と同じ時計の時刻
  const timeAt = (at) => est + (at - estAt) / 1000 - t0 - latency();

  const click = (when, freq, vol) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.06);
    o.connect(g).connect(out);
    o.start(when);
    o.stop(when + 0.07);
  };

  return {
    ctx,
    tick,
    timeAt,
    async load(url) {
      if (buffer) return;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`音源を読み込めませんでした (${res.status})`);
      const data = await res.arrayBuffer();
      buffer = await new Promise((ok, ng) => ctx.decodeAudioData(data, ok, ng));
    },
    // wait 秒後に曲の頭を鳴らす
    play(wait) {
      this.stop();
      src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(lp);
      t0 = ctx.currentTime + wait;
      src.start(t0);
    },
    stop() {
      if (!src) return;
      try {
        src.stop();
      } catch (e) {
        /* まだ鳴っていない */
      }
      src.disconnect();
      src = null;
    },
    // タイミング調整用のメトロノーム
    metronome(count, gap) {
      t0 = ctx.currentTime + 0.5;
      for (let i = 0; i < count; i++) click(t0 + i * gap, i % 4 === 0 ? 1320 : 880, 0.5);
    },
    tap: (good) => click(ctx.currentTime, good ? 1760 : 1180, 0.09),
    muffle() {
      const t = ctx.currentTime;
      lp.frequency.cancelScheduledValues(t);
      lp.frequency.setValueAtTime(650, t);
      lp.frequency.setValueAtTime(650, t + 0.14);
      lp.frequency.exponentialRampToValueAtTime(20000, t + 0.42);
    },
    resume: () => ctx.resume(),
    suspend: () => ctx.suspend(),
    dispose() {
      this.stop();
      try {
        if (navigator.audioSession) navigator.audioSession.type = "auto";
      } catch (e) {
        /* 対応していなければそのまま */
      }
      ctx.close();
    },
  };
}

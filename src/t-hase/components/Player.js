// サイト全体で1つの試聴プレイヤー。ページを移動しても再生が続く。
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { asset, isCrossOriginAssets } from "../lib/asset";

const PlayerContext = createContext(null);
export const usePlayer = () => useContext(PlayerContext);

const fmt = (sec) => {
  if (!isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const graphRef = useRef({ ctx: null, analyser: null, data: null, disabled: false });
  const [current, setCurrent] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");

  // <audio> を作る。音の解析（ビジュアライザー）が使えない環境では素の再生だけにする
  const makeAudio = useCallback((withAnalyser) => {
    const old = audioRef.current;
    if (old) {
      old.pause();
      old.removeAttribute("src");
    }
    const a = new Audio();
    a.preload = "metadata";
    if (withAnalyser && isCrossOriginAssets) a.crossOrigin = "anonymous";
    a.addEventListener("timeupdate", () => setTime(a.currentTime));
    a.addEventListener("durationchange", () => setDuration(a.duration));
    a.addEventListener("play", () => setPlaying(true));
    a.addEventListener("pause", () => setPlaying(false));
    a.addEventListener("ended", () => setPlaying(false));
    audioRef.current = a;
    return a;
  }, []);

  const connectAnalyser = useCallback((a) => {
    const g = graphRef.current;
    if (g.disabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!g.ctx) g.ctx = new Ctx();
      if (g.source) return;
      g.source = g.ctx.createMediaElementSource(a);
      g.analyser = g.ctx.createAnalyser();
      g.analyser.fftSize = 512;
      g.analyser.smoothingTimeConstant = 0.8;
      g.source.connect(g.analyser);
      g.analyser.connect(g.ctx.destination);
      g.data = new Uint8Array(g.analyser.frequencyBinCount);
    } catch (e) {
      g.disabled = true;
    }
  }, []);

  const start = useCallback(
    (song, a) => {
      setError("");
      setTime(song.startTime || 0);
      a.src = asset(song.sound);
      a.addEventListener(
        "loadedmetadata",
        () => {
          a.currentTime = song.startTime || 0;
        },
        { once: true },
      );
      a.play().catch(() => {});
    },
    [],
  );

  const play = useCallback(
    (song) => {
      let a = audioRef.current;
      if (current && song.sound === current.sound && a) {
        if (a.paused) a.play().catch(() => {});
        else a.pause();
        return;
      }
      setCurrent(song);
      if (!a) {
        a = makeAudio(!graphRef.current.disabled);
        // CORS が通らず読み込めなかった場合は、解析なしの再生に切り替えてやり直す
        a.addEventListener("error", function onErr() {
          if (a !== audioRef.current) return;
          if (!a.crossOrigin) {
            setError("音源を読み込めませんでした");
            return;
          }
          graphRef.current.disabled = true;
          graphRef.current.analyser = null;
          const plain = makeAudio(false);
          plain.addEventListener("error", () => setError("音源を読み込めませんでした"));
          plain.__song = a.__song || song;
          start(plain.__song, plain);
        });
        connectAnalyser(a);
      }
      const g = graphRef.current;
      if (g.ctx && g.ctx.state === "suspended") g.ctx.resume();
      a.__song = song;
      start(song, a);
    },
    [current, makeAudio, connectAnalyser, start],
  );

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }, []);

  const seek = useCallback((sec) => {
    const a = audioRef.current;
    if (a) a.currentTime = sec;
  }, []);

  const close = useCallback(() => {
    const a = audioRef.current;
    if (a) a.pause();
    setCurrent(null);
  }, []);

  // 0〜1 の音量レベルを n 本の帯域に分けて返す（解析できないときは null）
  const getLevels = useCallback((n) => {
    const g = graphRef.current;
    const a = audioRef.current;
    if (!g.analyser || !a || a.paused) return null;
    g.analyser.getByteFrequencyData(g.data);
    const usable = Math.floor(g.data.length * 0.6);
    const out = [];
    for (let i = 0; i < n; i++) {
      // 低音側を細かく、高音側を粗く分ける
      const from = Math.floor(usable * Math.pow(i / n, 1.6));
      const to = Math.max(from + 1, Math.floor(usable * Math.pow((i + 1) / n, 1.6)));
      let sum = 0;
      for (let j = from; j < to; j++) sum += g.data[j];
      out.push(sum / (to - from) / 255);
    }
    return out;
  }, []);

  useEffect(() => () => audioRef.current && audioRef.current.pause(), []);

  const value = { current, playing, time, duration, error, play, toggle, seek, close, getLevels };
  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

// 画面下に固定される再生バー
export function PlayerBar() {
  const p = usePlayer();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!p.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const levels = p.getLevels(64);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 64; i++) {
        const v = levels ? levels[i] : 0;
        const x = (i + 0.5) * (w / 64);
        const bh = Math.max(1, v * h);
        ctx.moveTo(x, h);
        ctx.lineTo(x, h - bh);
      }
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [p.current, p.getLevels]);

  if (!p.current) return null;
  const { current, playing, time, duration } = p;
  const ratio = duration ? time / duration : 0;

  return (
    <div className="playerBar" role="region" aria-label="試聴プレイヤー">
      <canvas ref={canvasRef} className="playerBar__viz" aria-hidden="true" />
      <img className="playerBar__jacket" src={asset(current.image)} alt="" />
      <button
        type="button"
        className="playerBar__toggle"
        onClick={p.toggle}
        aria-label={playing ? "一時停止" : "再生"}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <div className="playerBar__info">
        <p className="playerBar__title">{current.title}</p>
        {p.error ? (
          <p className="playerBar__error">{p.error}</p>
        ) : (
          <div className="playerBar__seek">
            <span>{fmt(time)}</span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={time}
              onChange={(e) => p.seek(Number(e.target.value))}
              style={{ "--ratio": ratio }}
              aria-label="再生位置"
            />
            <span>{fmt(duration)}</span>
          </div>
        )}
      </div>
      <button type="button" className="playerBar__close" onClick={p.close} aria-label="プレイヤーを閉じる">
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
    </div>
  );
}

export const PlayIcon = () => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
    <path d="M6 3.5v13l10.5-6.5z" fill="currentColor" />
  </svg>
);
export const PauseIcon = () => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
    <path d="M5.5 3.5h3v13h-3zM11.5 3.5h3v13h-3z" fill="currentColor" />
  </svg>
);

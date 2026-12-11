// 宇宙の背景（Illustration・Blog 用。Personality の丸窓の外にも使う）
//   ・3層の星：奥ほど小さく暗く、スクロールで奥ほどゆっくり動く（奥行き）
//   ・星はゆっくりまたたき、ときどき流れ星が横切る
//   ・うっすら色の付いた星雲（CSS のグラデーション）を重ねる
//   ・画面に固定。「視差効果を減らす」設定の人には、動かさずに描くだけ
import React, { useEffect, useRef } from "react";

const LAYERS = [
  { count: 0.00018, size: [0.4, 0.9], alpha: 0.45, speed: 0.04 }, // 奥
  { count: 0.00009, size: [0.8, 1.4], alpha: 0.7, speed: 0.1 },
  { count: 0.00003, size: [1.3, 2.1], alpha: 0.95, speed: 0.2 }, // 手前
];

export default function SpaceSky({ className = "", fixed = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 1;
    let H = 1;
    let stars = [];
    let meteor = null;
    let nextMeteor = performance.now() + 2500;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      stars = LAYERS.flatMap((l, li) =>
        Array.from({ length: Math.round(W * H * l.count) }, () => ({
          x: Math.random() * W,
          y: Math.random() * H,
          r: l.size[0] + Math.random() * (l.size[1] - l.size[0]),
          a: l.alpha * (0.6 + Math.random() * 0.4),
          tw: Math.random() * Math.PI * 2,
          li,
          tint: Math.random() < 0.12 ? "#9fd8ff" : Math.random() < 0.06 ? "#ffb3d6" : "#ffffff",
        })),
      );
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let running = true;
    const draw = (now) => {
      const sy = fixed ? window.scrollY : 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        const l = LAYERS[s.li];
        let y = (s.y - sy * l.speed) % H;
        if (y < 0) y += H;
        const tw = reduced ? 1 : 0.65 + Math.sin(now * 0.0015 + s.tw) * 0.35;
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // 流れ星
      if (!reduced) {
        if (!meteor && now > nextMeteor) {
          meteor = { x: Math.random() * W * 0.6 + W * 0.3, y: Math.random() * H * 0.4, t0: now };
        }
        if (meteor) {
          const t = (now - meteor.t0) / 900;
          if (t >= 1) {
            meteor = null;
            nextMeteor = now + 4000 + Math.random() * 6000;
          } else {
            const len = 140;
            const x = meteor.x - t * W * 0.35;
            const y = meteor.y + t * H * 0.18;
            const g = ctx.createLinearGradient(x, y, x + len, y - len * 0.5);
            g.addColorStop(0, `rgba(255,255,255,${1 - t})`);
            g.addColorStop(1, "rgba(159,216,255,0)");
            ctx.globalAlpha = 1;
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + len, y - len * 0.5);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      if (running && !reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const onVis = () => {
      running = !document.hidden;
      if (running && !reduced) raf = requestAnimationFrame(draw);
      else cancelAnimationFrame(raf);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [fixed]);

  return (
    <div className={`space ${fixed ? "space--fixed" : ""} ${className}`} aria-hidden="true">
      <div className="space__nebula" />
      <canvas ref={canvasRef} className="space__stars" />
    </div>
  );
}

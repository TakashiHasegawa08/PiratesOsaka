// Music ページの背景：砂の惑星（絵は Nano Banana で作ったもの）
//   重ね順：空 → 惑星 → [ 地面のまとまり：太陽 → 遠くの岩山 → 砂丘 ] → 流れる砂 → かすみ
//   ・地面のまとまりは、画面の下にそろえて置く（幅は画面いっぱい、縦長の画面では高さに合わせて広げる）
//   ・惑星は地面とは別に、空の右上に置く（地面と重ならないように）
//   ・スクロールで地面が下からせり上がり、絵の一番下が画面の下に着いたら止まる
import React, { useEffect, useRef } from "react";

const IMG_W = 1344; // 地面の絵の元の大きさ
// 砂丘（手前）と岩山（奥）を別の速さでせり上げて、奥行きを出す
//   start：最初に下げておく量（画面の高さに対する %）　speed：スクロールに対してせり上がる速さ
//   どちらも下げた分だけ上がったら止まる。岩山の足元には左右反転した岩山がもう一列あるので、砂丘より先に上がっても切れ目は見えない
const DUNES_START = 55;
const DUNES_SPEED = 0.5;
const FAR_START = 14;
const FAR_SPEED = 0.1;
const MESA_DROP = 22; // 止まったとき、岩山の足元が砂丘の裏に隠れるよう、絵の 22px 分だけ下げておく
const PLANET_START = 1.5; // 惑星：最初に下げておく量（%）
const PLANET_SPEED = 0.04;

export default function DesertSky() {
  const rootRef = useRef(null);
  const sandRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ground = root.querySelector(".desert__ground");
    const far = root.querySelector(".desert__far");
    const dunes = root.querySelector(".desert__dunes");
    const planet = root.querySelector(".desert__planet");

    // スクロールに合わせて、下から地面をせり上げる（絵の一番下が画面の下に着いたら止める）
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = reduced ? 1e9 : window.scrollY; // 動きを減らす設定なら最初から止まる位置
        const h = window.innerHeight;
        const scale = ground.offsetWidth / IMG_W;
        const d = Math.max(0, (DUNES_START / 100) * h - y * DUNES_SPEED);
        const f = Math.max(0, (FAR_START / 100) * h - y * FAR_SPEED) + MESA_DROP * scale;
        dunes.style.transform = `translate3d(0, ${d}px, 0)`;
        far.style.transform = `translate3d(0, ${f}px, 0)`;
        const pl = Math.max(0, (PLANET_START / 100) * h - y * PLANET_SPEED);
        planet.style.transform = `translate3d(0, ${pl}px, 0)`;
        ticking = false;
      });
    };
    window.addEventListener("resize", onScroll);
    if (!reduced) window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // 流れる砂
    const canvas = sandRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 1;
    let H = 1;
    let grains = [];
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      const n = Math.round((W * H) / 9000);
      grains = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: H * (0.45 + Math.random() * 0.55),
        v: 0.4 + Math.random() * 1.6,
        r: 0.5 + Math.random() * 1.3,
        p: Math.random() * Math.PI * 2,
      }));
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let running = true;
    const frame = (now) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const g of grains) {
        g.x += g.v;
        if (g.x > W + 10) g.x = -10;
        const y = g.y + Math.sin(now * 0.001 + g.p) * 6;
        ctx.globalAlpha = 0.25 + (g.v / 2) * 0.5;
        ctx.fillStyle = "#ffe2b3";
        ctx.fillRect(g.x, y, g.r * 2.4, g.r);
      }
      if (running) raf = requestAnimationFrame(frame);
    };
    if (!reduced) raf = requestAnimationFrame(frame);

    // 画面に出ていないとき（タブの裏など）は止める
    const onVis = () => {
      running = !document.hidden && !reduced;
      if (running) raf = requestAnimationFrame(frame);
      else cancelAnimationFrame(raf);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={rootRef} className="desert" aria-hidden="true">
      <div className="desert__sky" style={{ backgroundImage: "url(/img/desert/sky.webp)" }} />
      <img className="desert__planet" src="/img/desert/planet.webp" alt="" />
      <div className="desert__ground">
        {/* 奥：太陽 → 岩山のふもとから続く地面 → 岩山 */}
        <div className="desert__far">
          <img className="desert__sun" src="/img/desert/sun.webp" alt="" />
          <div className="desert__floor" />
          <img className="desert__mesas" src="/img/desert/mesas.webp" alt="" />
          {/* 岩山を左右反転して、ひとつ手前の列として足元に足す（下の切れ目を隠す） */}
          <img className="desert__mesas desert__mesas--near" src="/img/desert/mesas.webp" alt="" />
        </div>
        {/* 手前：砂丘 */}
        <img className="desert__dunes" src="/img/desert/dunes.webp" alt="" />
      </div>
      <canvas ref={sandRef} className="desert__sand" />
      {/* 陽炎のようなかすみ */}
      <div className="desert__haze" />
    </div>
  );
}

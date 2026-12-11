// 画像が「小さな四角のタイル」の集まりとして組み上がって現れる
//   ・画面に入ったら、6×6 のタイルが斜めに波のように、少しずつ時間差で現れる
//   ・各タイルは一瞬ピンク／水色に光ってから、画像の一部に変わる
//   ・全部そろったらタイルを消して、元の画像（img）に切りかえる（ホバーなどは今まで通り）
//   ・「視差効果を減らす」設定の人には、タイルなしで普通に出す
import React, { useEffect, useMemo, useRef, useState } from "react";

const N = 6; // 縦横のタイル数
const SPREAD = 0.55; // 波が端から端まで届く時間（秒）
const JITTER = 0.18; // タイルごとのばらつき（秒）
const DURATION = 0.5; // 1枚のタイルが現れる時間（秒）

export default function TileImage({ src, alt, className }) {
  const ref = useRef(null);
  const [state, setState] = useState("wait"); // wait → play → done

  // タイルごとの遅れ。斜め方向の波 + ばらつき。光る色もここで決める
  const tiles = useMemo(() => {
    const list = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const wave = (r + c) / (2 * (N - 1));
        list.push({
          r,
          c,
          delay: wave * SPREAD + Math.random() * JITTER,
          tint: Math.random() < 0.5 ? "pink" : "cyan",
        });
      }
    }
    return list;
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("done");
      return undefined;
    }
    const el = ref.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setState("play");
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (state !== "play") return undefined;
    const t = setTimeout(() => setState("done"), (SPREAD + JITTER + DURATION) * 1000 + 80);
    return () => clearTimeout(t);
  }, [state]);

  return (
    <span ref={ref} className={`tileImg is-${state}`}>
      <img src={src} alt={alt} className={className} />
      {state === "play" && (
        <span className="tileImg__grid" aria-hidden="true">
          {tiles.map((t) => (
            <i
              key={`${t.r}-${t.c}`}
              className={`tileImg__tile tint-${t.tint}`}
              style={{
                left: `${(t.c / N) * 100}%`,
                top: `${(t.r / N) * 100}%`,
                width: `${100 / N}%`,
                height: `${100 / N}%`,
                backgroundImage: `url(${src})`,
                backgroundSize: `${N * 100}% ${N * 100}%`,
                backgroundPosition: `${(t.c / (N - 1)) * 100}% ${(t.r / (N - 1)) * 100}%`,
                animationDelay: `${t.delay}s`,
                animationDuration: `${DURATION}s`,
              }}
            />
          ))}
        </span>
      )}
    </span>
  );
}

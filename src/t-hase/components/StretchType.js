// 大見出し用のタイポグラフィ。
// 文字ごとに Archivo の幅（wdth）と太さ（wght）を変え、曲の再生中は音の帯域に合わせて伸び縮みする。
import React, { useEffect, useRef, useState } from "react";
import { usePlayer } from "./Player";

const REST = { wdth: 112, wght: 700 };
const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function StretchType({ text, as: Tag = "h1", className = "", intro = false }) {
  const chars = Array.from(text);
  const refs = useRef([]);
  const { playing, getLevels } = usePlayer();
  const [introDone, setIntroDone] = useState(!intro || reduceMotion());

  // 表示時に一度だけ、細い字幅から通常の字幅へ広がる
  useEffect(() => {
    if (introDone) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setIntroDone(true)));
    return () => cancelAnimationFrame(id);
  }, [introDone]);

  // 再生中は音に合わせて字幅を動かす
  useEffect(() => {
    const els = refs.current;
    if (!playing || reduceMotion()) {
      els.forEach((el) => el && (el.style.fontVariationSettings = ""));
      return;
    }
    const state = chars.map(() => ({ ...REST }));
    let raf;
    const tick = () => {
      const levels = getLevels(chars.length);
      if (levels) {
        chars.forEach((_, i) => {
          const el = els[i];
          if (!el) return;
          const v = Math.min(1, Math.pow(levels[i], 1.4) * 1.1);
          const target = { wdth: 62 + v * 63, wght: 300 + v * 500 };
          const s = state[i];
          s.wdth += (target.wdth - s.wdth) * 0.25;
          s.wght += (target.wght - s.wght) * 0.25;
          el.style.fontVariationSettings = `"wdth" ${s.wdth.toFixed(1)}, "wght" ${s.wght.toFixed(0)}`;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [playing, text]);

  return (
    <Tag
      className={`stretch ${introDone ? "is-in" : ""} ${playing ? "is-live" : ""} ${className}`}
      aria-label={text}
    >
      {chars.map((c, i) => (
        <span
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className="stretch__ch"
          style={{ "--i": i }}
          aria-hidden="true"
        >
          {c === " " ? " " : c}
        </span>
      ))}
    </Tag>
  );
}

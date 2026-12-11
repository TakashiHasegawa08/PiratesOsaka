// 大見出し用のタイポグラフィ。表示したときに一度だけ、細い字幅から通常の字幅へ広がる
// （以前あった「音に合わせて伸び縮みする」処理は外した）
import React, { useEffect, useState } from "react";

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function StretchType({ text, as: Tag = "h1", className = "", intro = true }) {
  const chars = Array.from(text);
  const [introDone, setIntroDone] = useState(!intro || reduceMotion());

  useEffect(() => {
    if (introDone) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setIntroDone(true)));
    return () => cancelAnimationFrame(id);
  }, [introDone]);

  return (
    <Tag className={`stretch ${introDone ? "is-in" : ""} ${className}`} aria-label={text}>
      {chars.map((c, i) => (
        <span key={i} className="stretch__ch" style={{ "--i": i }} aria-hidden="true">
          {c === " " ? " " : c}
        </span>
      ))}
    </Tag>
  );
}

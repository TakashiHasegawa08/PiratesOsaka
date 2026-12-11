// =========================================================
// claude-motion-reel.html から取り入れたモーション部品
//   - SplitReveal     : マスクの中から1文字ずつせり上がる文字（TEXT REVEAL / KINETIC TYPE）
//   - RevealImage     : 下からワイプして現れる画像（IMAGE REVEAL）
//   - Magnetic        : カーソルに吸い寄せられるボタン（MAGNETIC CURSOR）
// 動きを減らす設定（prefers-reduced-motion）のときは、どれも動かさずに表示する
// =========================================================
import React, { useEffect, useRef, useState } from "react";

export const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 画面に入ったら一度だけ true になる
export function useInViewOnce(options = { threshold: 0.25 }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduceMotion() || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
}

// ---------------------------------------------------------
// 文字のリビール
// ---------------------------------------------------------
export function SplitReveal({ text, as: Tag = "h2", className = "", delay = 0, immediate = false }) {
  const [ref, inView] = useInViewOnce({ threshold: 0.4 });
  const show = immediate || inView;
  return (
    <Tag ref={ref} className={`splitReveal ${show ? "is-in" : ""} ${className}`} aria-label={text}>
      {Array.from(text).map((c, i) => (
        <span className="splitReveal__mask" key={i} aria-hidden="true">
          <span className="splitReveal__ch" style={{ transitionDelay: `${delay + i * 0.045}s` }}>
            {c === " " ? " " : c}
          </span>
        </span>
      ))}
    </Tag>
  );
}

// ---------------------------------------------------------
// 画像のリビール
// ---------------------------------------------------------
export function RevealImage({ src, alt = "", className = "", delay = 0 }) {
  const [ref, inView] = useInViewOnce({ threshold: 0.2 });
  return (
    <div
      ref={ref}
      className={`revealImage ${inView ? "is-in" : ""} ${className}`}
      style={{ "--delay": `${delay}s` }}
    >
      {/* clip-path を付けた要素は IntersectionObserver で検知されないので、内側の要素を切り抜く */}
      <div className="revealImage__clip">
        <img src={src} alt={alt} loading="lazy" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// カーソルに吸い寄せられるボタン
// ---------------------------------------------------------
export function Magnetic({ children, strength = 0.35, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const inner = el.firstElementChild;
    let raf = 0;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const range = Math.max(r.width, r.height) * 1.1;
      const f = Math.max(0, 1 - Math.hypot(dx, dy) / range);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate(${dx * f * strength}px, ${dy * f * strength}px)`;
        if (inner) inner.style.transform = `translate(${dx * f * strength * 0.5}px, ${dy * f * strength * 0.5}px)`;
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      el.style.transform = "";
      if (inner) inner.style.transform = "";
    };
    const zone = el.parentElement;
    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", leave);
    return () => {
      zone.removeEventListener("pointermove", move);
      zone.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <span className={`magnetic ${className}`}>
      <span className="magnetic__body" ref={ref}>
        {children}
      </span>
    </span>
  );
}

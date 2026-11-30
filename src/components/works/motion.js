// =========================================================
// claude-motion-reel.html から取り入れたモーション部品
//   - SplitReveal     : マスクの中から1文字ずつせり上がる文字（TEXT REVEAL / KINETIC TYPE）
//   - RevealImage     : 下からワイプして現れる画像（IMAGE REVEAL）
//   - VelocityMarquee : スクロールの速さで流れ・傾くマーキー（VELOCITY MARQUEE）
//   - Magnetic        : カーソルに吸い寄せられるボタン（MAGNETIC CURSOR）
//   - PageWipe / WipeLink : タイルで画面を覆って切り替える遷移（STAGGER / PAGE TRANSITION）
// 動きを減らす設定（prefers-reduced-motion）のときは、どれも動かさずに表示する
// =========================================================
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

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
// スクロール速度で流れるマーキー
// ---------------------------------------------------------
export function VelocityMarquee({ words, rows = ["", "outline"] }) {
  const wrapRef = useRef(null);
  const rowRefs = useRef([]);
  const text = Array(6).fill(words.join(" ✳ ") + " ✳ ").join("");

  useEffect(() => {
    if (reduceMotion()) return;
    const wrap = wrapRef.current;
    let raf = 0;
    let visible = false;
    let x = 0;
    let lastY = window.scrollY;
    let vel = 0;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      const v = (y - lastY) / Math.max(dt, 0.001); // px/s
      lastY = y;
      vel += (v - vel) * 0.12; // なめらかに
      x += (60 + Math.abs(vel) * 0.35) * dt; // 基本速度 + スクロール速度
      const skew = Math.max(-14, Math.min(14, vel / 120));
      rowRefs.current.forEach((row, i) => {
        if (!row) return;
        const w = row.scrollWidth / 6;
        const off = x % w;
        const dir = i % 2 ? 1 : -1;
        row.style.transform = `translate3d(${dir < 0 ? -off : off - w}px,0,0) skewX(${dir * skew}deg)`;
      });
      if (visible) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        last = performance.now();
        lastY = window.scrollY;
        raf = requestAnimationFrame(tick);
      } else cancelAnimationFrame(raf);
    });
    io.observe(wrap);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="velocityMarquee" ref={wrapRef} aria-hidden="true">
      {rows.map((cls, i) => (
        <div className={`velocityMarquee__row ${cls}`} key={i} ref={(el) => (rowRefs.current[i] = el)}>
          {text}
        </div>
      ))}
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

// ---------------------------------------------------------
// 縦の帯で切り替えるページ遷移
// ---------------------------------------------------------
const WipeContext = createContext(null);
const TILE_MS = 360; // タイル1枚が開く・閉じる時間
const STEP_MS = 28; // 中心からの距離1マスあたりの遅れ

// 画面サイズに合わせたタイルの並び（PCは横14枚、スマホは横7枚の正方形）
function makeTiles() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const cols = w <= 768 ? 7 : 14;
  const size = w / cols;
  const rows = Math.ceil(h / size);
  const tiles = [];
  let maxD = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const d = Math.hypot(x + 0.5 - cols / 2, y + 0.5 - rows / 2);
      maxD = Math.max(maxD, d);
      // ところどころピンクのタイルを混ぜる
      tiles.push({ key: `${x}-${y}`, d, pink: (x * 3 + y * 5) % 17 === 0 });
    }
  }
  return { cols, size, tiles, maxD };
}

export function PageWipeProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [phase, setPhase] = useState("idle"); // idle → cover → covered → reveal → idle
  const [grid, setGrid] = useState(() => makeTiles());
  const duration = grid.maxD * STEP_MS + TILE_MS + 40;

  useEffect(() => {
    let t;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => setGrid(makeTiles()), 150);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const go = useCallback(
    (to) => {
      if (reduceMotion()) {
        navigate(to);
        return;
      }
      if (phase !== "idle") return;
      setPhase("cover");
      setTimeout(() => {
        navigate(to);
        window.scrollTo(0, 0);
        setPhase("covered");
      }, duration);
    },
    [navigate, phase, duration],
  );

  // 遷移先が描画されたらタイルを外側から消していく
  useEffect(() => {
    if (phase === "covered") {
      const id = requestAnimationFrame(() => setPhase("reveal"));
      return () => cancelAnimationFrame(id);
    }
    if (phase === "reveal") {
      // タイルが消えきったら次の遷移を受け付ける
      const t = setTimeout(() => setPhase("idle"), duration + 60);
      return () => clearTimeout(t);
    }
  }, [phase, location.pathname]);

  return (
    <WipeContext.Provider value={go}>
      {children}
      <div
        className={`pageWipe is-${phase}`}
        style={{ gridTemplateColumns: `repeat(${grid.cols}, 1fr)`, gridAutoRows: `${grid.size}px` }}
        aria-hidden="true"
      >
        {grid.tiles.map((t) => (
          <i
            key={t.key}
            className={t.pink ? "is-pink" : ""}
            style={{
              // 覆うときは中心から、消えるときは外側から
              "--in": `${Math.round(t.d * STEP_MS)}ms`,
              "--out": `${Math.round((grid.maxD - t.d) * STEP_MS)}ms`,
            }}
          />
        ))}
      </div>
    </WipeContext.Provider>
  );
}

// 内部リンク。押すとタイルで画面を覆ってからページを切り替える
export function WipeLink({ to, children, className = "", ...rest }) {
  const go = useContext(WipeContext);
  const onClick = (e) => {
    if (!go || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(to);
  };
  return (
    <a href={to} onClick={onClick} className={className} {...rest}>
      {children}
    </a>
  );
}

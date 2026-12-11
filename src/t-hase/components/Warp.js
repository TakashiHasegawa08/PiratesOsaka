// ページを移るときのワープ演出
//   サイト内リンクを押すと、星が線になって後ろへ流れ（ハイパースペース）→ 白く光った瞬間にページが切り替わり
//   → 光が引いて、新しいページに着く
//   ・押したリンクはここで一度止めて、演出の山場でページを切り替える
//   ・同じページ内のリンク（#付き）、外部リンク、新しいタブで開く操作は対象外
//   ・「視差効果を減らす」設定の人には演出なしですぐ切り替える
//   ・トップ（/）へ戻るときだけ、演出を逆再生する（光の線が中心へ吸いこまれるように戻っていく）
import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const DURATION = 1300; // 演出の長さ（ms）
const SWITCH_AT = 0.5; // ページを切り替えるタイミング（演出の何割のところか）
const STARS = 520;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeIn = (x) => x * x * x;

export default function Warp() {
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const busy = useRef(false);
  const pathRef = useRef(pathname);
  pathRef.current = pathname;
  // navigate はページが変わるたびに作り直されるので、参照だけ持っておく（演出が途中で止まらないように）
  const navRef = useRef(navigate);
  navRef.current = navigate;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const run = (to, reverse = false) => {
      busy.current = true;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = window.innerWidth;
      const H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.display = "block";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.hypot(W, H) / 2;
      // 星：画面の中心から見た向きと、奥行き
      const stars = Array.from({ length: STARS }, () => ({
        a: Math.random() * Math.PI * 2,
        d: 0.04 + Math.random() * 0.96,
        c: Math.random(),
        w: 0.6 + Math.random() * 1.6,
      }));
      const start = performance.now();
      let switched = false;

      const frame = (now) => {
        const real = clamp((now - start) / DURATION);
        // 逆再生のときは、絵だけ時間を逆にたどる（ページを切り替えるのは同じく真ん中）
        const t = reverse ? 1 - real : real;
        if (!switched && real >= SWITCH_AT) {
          switched = true;
          navRef.current(to);
        }
        ctx.clearRect(0, 0, W, H);

        // 背景：出発で暗くなり、到着で透明に戻る
        const dark = t < SWITCH_AT ? clamp(t / 0.3) : 1 - clamp((t - SWITCH_AT - 0.1) / 0.35);
        ctx.fillStyle = `rgba(4, 5, 14, ${0.92 * dark})`;
        ctx.fillRect(0, 0, W, H);

        // 星の線：出発は加速、到着は減速しながら伸びて消える
        const go = t < SWITCH_AT ? easeIn(t / SWITCH_AT) : 1 - easeIn(clamp((t - SWITCH_AT) / (1 - SWITCH_AT)));
        const alpha = t < SWITCH_AT ? clamp(t / 0.12) : 1 - clamp((t - SWITCH_AT) / (1 - SWITCH_AT));
        ctx.lineCap = "round";
        for (const s of stars) {
          const r0 = s.d * R * (0.15 + go * 0.9);
          const len = 4 + go * go * R * 0.9 * s.d;
          const x0 = cx + Math.cos(s.a) * r0;
          const y0 = cy + Math.sin(s.a) * r0;
          const x1 = cx + Math.cos(s.a) * (r0 + len);
          const y1 = cy + Math.sin(s.a) * (r0 + len);
          ctx.strokeStyle =
            s.c < 0.12 ? `rgba(255, 120, 190, ${alpha})` : s.c < 0.42 ? `rgba(170, 222, 255, ${alpha})` : `rgba(240, 246, 255, ${alpha})`;
          ctx.lineWidth = s.w * (0.6 + go);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }

        // 切り替えの瞬間に、中心から白く光る
        const flash = 1 - clamp(Math.abs(t - SWITCH_AT) / 0.12);
        if (flash > 0) {
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
          g.addColorStop(0, `rgba(255, 255, 255, ${flash})`);
          g.addColorStop(0.5, `rgba(200, 230, 255, ${flash * 0.85})`);
          g.addColorStop(1, `rgba(120, 160, 255, ${flash * 0.5})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        }

        if (real < 1) {
          raf = requestAnimationFrame(frame);
        } else {
          canvas.style.display = "none";
          busy.current = false;
        }
      };
      raf = requestAnimationFrame(frame);
    };

    // サイト内リンクのクリックを先に受け取る（React Router より前）
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === pathRef.current) return; // 同じページ（#付き含む）はそのまま
      // ブログの中（一覧 ⇄ 記事）の移動はワープなしで、すぐ切りかえる
      const inBlog = (p) => p === "/blog" || p.startsWith("/post/");
      if (inBlog(url.pathname) && inBlog(pathRef.current)) return;
      e.preventDefault();
      e.stopPropagation();
      const to = url.pathname + url.search + url.hash;
      if (reduced) {
        navRef.current(to);
        return;
      }
      if (busy.current) return;
      run(to, url.pathname === "/");
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} className="warp" aria-hidden="true" />;
}

// t-hase トップの冒頭演出
//   スクロールで、スペースコロニーの縦穴を下っていく。3D の画面は背景に固定して、その上をスクロールさせる
//   1. ロゴ（線で描いて出現 → スクロールで粒になって散る）
//   2. 真上からの俯瞰 → 回り込んで壁を横から → 壁に沿って下る
//   3. キャラクターが回りながら現れ、地面に着地
//   4. 降下中、T.HASE をあらわすワードが周りに次々と浮かぶ
//   5. 着地の少し前から、ゲームの小窓風の「特徴（TRAIT）」の表示が出る（押すと各ページへ）
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { createColonyScene } from "./scene";
import { createLogo } from "./logo";
import { scrollToY } from "../lib/smoothScroll";

// スキル表示：pos は上下どちらに置くか（top はヘッダーのすぐ下、bottom はフッターのすぐ上）、pc・sp は左からの位置（%）
//   line：引き出し線を出す辺（right / left / bottom）
const SKILLS = [
  // 左上：音楽　右上：パーソナリティ　左下：イラストレーション　右下：WEBサイト
  { id: "01", tag: "MUSIC", title: "音楽制作", text: "作詞・作曲・編曲。試聴できます。", to: "/music", at: 0.86, pos: "top", pc: 4, sp: 4, line: "right" },
  { id: "03", tag: "PERSONA", title: "パーソナリティ", text: "好きなもの、人となり。", to: "/personality", at: 0.885, pos: "top", pc: 70, sp: 52, line: "left" },
  { id: "02", tag: "ILLUST", title: "イラストレーション", text: "ジャケットやキャラクターの絵。", to: "/illustration", at: 0.91, pos: "bottom", pc: 3, sp: 4, line: "right" },
  { id: "04", tag: "WEB", title: "WEBサイト・アプリ", text: "企画・デザイン・開発までまとめて担当。", to: "/web", at: 0.935, pos: "bottom", pc: 70, sp: 52, line: "left" },
];

// 人物の左隣に並ぶアイコンの位置と表示タイミング
const BLOG = { to: "/blog", at: 0.95, pc: 30, sp: 5 };

// 降下中に浮かぶ、T.HASE をあらわすワード
//   ロゴが散ったらすぐ始まり、1語ずつ画面の離れた位置に大きく浮かび上がっては消える
//   x・y：ワードの中心の位置（画面に対する %）。続けて出るワード同士は離しておく
//   ink：pink / cyan で色ベタの帯に抜き文字　cap：左上に小さく添える見出し（「好きな食べ物」など）
//   scale：ほかのワードより小さく（控えめに）したいときの倍率
//   ※ p-o.ltd のプロフィールから拾った仮の内容。あとで差し替え・追加してください
const PERSONA = [
  { t: "創り人。", x: 50, y: 46 },
  { t: "兵庫県尼崎市", cap: "出身", x: 36, y: 26, ink: "pink" },
  { t: "赤ワイン", cap: "好きなお酒", x: 62, y: 70, scale: 0.6 }, // ほかより控えめに小さく
  { t: "株式会社PO", x: 56, y: 48 },
  { t: "音楽制作", cap: "DTMer", x: 40, y: 30, ink: "cyan" },
  { t: "イラストレーション", x: 52, y: 74 },
  { t: "Bass", cap: "パート", x: 46, y: 26, ink: "pink" },
  { t: "バンドヤロウ", x: 54, y: 70 },
  { t: "Geminids2", x: 50, y: 28, cap: "プロデューサー" },
  { t: "ワタクシゴト", x: 40, y: 70, ink: "cyan" },
  { t: "フットサル", x: 58, y: 26 },
  { t: "ガンバ大阪", cap: "サポーター", x: 50, y: 72 },
  { t: "FCイワシーズ", cap: "フットサルチーム", x: 44, y: 26 },
  { t: "ドラマ好き", x: 58, y: 70, scale: 0.6 }, // 控えめに小さく
];
const PERSONA_FROM = 0.14; // ロゴが散りきったところ
const PERSONA_TO = 0.79; // キャラクターが落ち始める前
const PERSONA_STEP = (PERSONA_TO - PERSONA_FROM) / PERSONA.length;
const PERSONA_LIFE = PERSONA_STEP * 1.7; // ひとつが出ている長さ（同時に見えるのは2語まで）
// 文字数と位置に合わせて、画面からはみ出さない範囲でできるだけ大きく
//   英数字は和文の 0.6 文字分として数える
const personaSize = (w) => {
  const len = [...w.t].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? 0.6 : 1), 0) + (w.ink ? 0.4 : 0);
  const room = 2 * Math.min(w.x, 100 - w.x) - 8; // 左右の余白 4vw ずつ
  const k = w.scale || 1;
  return `min(${(Math.min(15, room / len) * k).toFixed(2)}vw, ${(22 * k).toFixed(1)}vh)`;
};

// 着地したあとに、人物の右に白い文字で浮かび上がるプロフィール（スキルの窓とは別の表現）
//   k：小さな見出し、v：本文。上から1行ずつ、ぼやけた状態からくっきり浮かび上がる
//   ※「about」の文は仮。あとで差し替えてください
const PROFILE_AT = 0.97;
const PROFILE = [
  { k: "name", v: "T.HASE", secondary: "長谷川 崇" },
  { k: "born", v: "1975.08.12", note: "（昭和50年）" }, // note：すぐ横に小さく添える
  { k: "hometown", v: "兵庫県尼崎市" },
  { k: "role", v: "株式会社PO 代表" },
  { k: "about", v: "作曲・イラスト・Web とアプリ制作。\nときどきフットサル。" },
];
const PROFILE_STEP = 380; // 1行ごとの間隔（ms）

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function SkillPanel({ s, shown, panelRef, textRef }) {
  const inner = (
    <>
      <span className="hud__head">
        <span>TRAIT_{s.id}</span>
        <i>// {s.tag}</i>
      </span>
      <span className="hud__title" data-text={s.title}>
        {s.title}
      </span>
      <span className="hud__gauge" aria-hidden="true">
        <i />
      </span>
      <span className="hud__text" ref={textRef} aria-label={s.text} />
      <span className="hud__foot">
        {/* 押せることを伝える：レーダーの点（輪が広がる）＋光の帯が流れる文字＋順番に光る山形 */}
        <span className="hud__action">
          <span className="hud__ping" aria-hidden="true" />
          <span className="hud__click">CLICK TO OPEN</span>
          <span className="hud__tap">TAP TO OPEN</span>
        </span>
        <u />
        {/* 矢印のボタン：枠の中を矢印が右へ抜けて、また左から入ってくる */}
        <span className="hud__go" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </span>
      </span>
    </>
  );
  const common = { className: "hud__panel", tabIndex: shown ? 0 : -1 };
  return (
    <div ref={panelRef} className={`hud ${shown ? "is-on" : ""}`} data-line={s.line}>
      {s.to ? (
        <Link to={s.to} {...common}>
          {inner}
        </Link>
      ) : s.href.startsWith("#") ? (
        <a
          href={s.href}
          {...common}
          onClick={(e) => {
            e.preventDefault();
            const el = document.querySelector(s.href);
            if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY, true);
          }}
        >
          {inner}
        </a>
      ) : (
        <a href={s.href} {...common}>
          {inner}
        </a>
      )}
    </div>
  );
}

export default function ColonyIntro() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const glRef = useRef(null);
  const logoRef = useRef(null);
  const veilRef = useRef(null); // 冒頭のロゴの後ろに敷く黒い幕
  const svgRef = useRef(null);
  const panelRefs = useRef([]);
  const textRefs = useRef([]);
  const lineRefs = useRef([]);
  const dotRefs = useRef([]);
  const hintRef = useRef(null);
  const profileRef = useRef(null);
  const iconsRef = useRef(null);
  const personaRef = useRef(null);
  const [shown, setShown] = useState(SKILLS.map(() => false));
  const [isSp, setIsSp] = useState(false);

  useEffect(() => {
    const reduced = reducedMotion();
    const sp = window.innerWidth <= 768;
    setIsSp(sp);
    const scene = createColonyScene(glRef.current, { lite: sp, reduced });
    const logo = createLogo(logoRef.current);
    const shownNow = SKILLS.map(() => false);
    let profileOn = false;
    let profileStart = 0;
    let profileTyped = -1;
    const typeStart = SKILLS.map(() => 0);
    const personaState = PERSONA.map(() => "");

    let W = 1;
    let H = 1;
    const resize = () => {
      const r = stageRef.current.getBoundingClientRect();
      W = r.width;
      H = r.height;
      scene.resize(W, H);
      logo.resize(W, H);
      svgRef.current.setAttribute("viewBox", `0 0 ${W} ${H}`);
      setIsSp(window.innerWidth <= 768);
    };
    resize();

    // スクロールの進み具合（セクションの先頭 0 → 最後まで 1）
    const target = () => {
      const r = sectionRef.current.getBoundingClientRect();
      return clamp(-r.top / (r.height - window.innerHeight));
    };
    let p = target();
    let raf = 0;
    let running = false;
    let last = performance.now();

    const frame = (now) => {
      // ページを移った直後など、要素がもう無いときは何もしない
      if (!sectionRef.current || !stageRef.current) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const tp = target();
      p = reduced ? tp : p + (tp - p) * Math.min(1, dt * 6);

      const { headX, headY, chestY, waistY } = scene.render(p, now);
      logo.draw(p, now, reduced);
      // 黒い幕：ロゴが出ている冒頭だけ。スクロールを始めたらフワッと消す（先頭に戻るとまた出る）
      if (veilRef.current) veilRef.current.classList.toggle("is-off", tp > 0.004);
      if (hintRef.current) hintRef.current.style.opacity = String(1 - clamp(p / 0.04));

      // パーソナリティのワード：出る前 "" → 出ている "on" → 消えた "past"
      const words = personaRef.current?.children;
      if (words) {
        PERSONA.forEach((w, i) => {
          const st = PERSONA_FROM + i * PERSONA_STEP;
          const state = p < st ? "" : p < Math.min(st + PERSONA_LIFE, PERSONA_TO) ? "on" : "past";
          if (state !== personaState[i]) {
            personaState[i] = state;
            words[i].classList.toggle("is-on", state === "on");
            words[i].classList.toggle("is-past", state === "past");
          }
        });
      }

      // プロフィール：着地のあとに、1行ずつ浮かび上がる
      const prof = profileRef.current;
      if (prof) {
        const on = p >= PROFILE_AT;
        if (on !== profileOn) {
          profileOn = on;
          profileStart = now;
          profileTyped = -1;
          prof.classList.toggle("is-on", on);
        }
        const rows = !on ? 0 : reduced ? PROFILE.length : Math.floor(Math.max(0, now - profileStart - 200) / PROFILE_STEP) + 1;
        if (rows !== profileTyped) {
          profileTyped = rows;
          prof.querySelectorAll(".prof__row").forEach((row, i) => row.classList.toggle("is-shown", i < rows));
        }
      }

      iconsRef.current?.classList.toggle("is-on", p >= BLOG.at);

      // スキル表示
      const stageBox = stageRef.current.getBoundingClientRect();
      SKILLS.forEach((s, i) => {
        const on = p >= s.at;
        if (on !== shownNow[i]) {
          shownNow[i] = on;
          typeStart[i] = now;
          setShown([...shownNow]);
        }
        const textEl = textRefs.current[i];
        const line = lineRefs.current[i];
        const dot = dotRefs.current[i];
        if (!on) {
          if (textEl) textEl.textContent = "";
          if (line) line.style.opacity = "0";
          if (dot) dot.style.opacity = "0";
          return;
        }
        // 説明文を1文字ずつ打ち出す
        const n = reduced ? s.text.length : Math.floor(clamp((now - typeStart[i] - 250) / 700) * s.text.length);
        if (textEl) textEl.innerHTML = s.text.slice(0, n) + (n < s.text.length ? "<b></b>" : "");
        // パネルからキャラクターの頭へ引き出し線
        const panel = panelRefs.current[i];
        if (panel && line && dot) {
          const b = panel.getBoundingClientRect();
          const x0 = b.left - stageBox.left;
          const y0 = b.top - stageBox.top;
          // カギ形の線（PC・スマホ共通）
          //   上の窓：窓の下の辺から縦に降りて、胸の高さで人物へ曲がる
          //   下の窓：窓の上の辺から縦に上がって、腰の高さで人物へ曲がる
          //   線の先は人物の体の脇（左の窓は体の左側、右の窓は体の右側）
          const above = y0 + b.height / 2 < headY;
          const fromLeft = s.line === "right"; // 左側にある窓
          const sx = x0 + b.width * (fromLeft ? 0.58 : 0.46);
          const sy = above ? y0 + b.height : y0;
          const ty = above ? chestY : waistY;
          const gap = W * (above ? 0.045 : 0.02);
          const tx = headX + (fromLeft ? -gap : gap);
          line.setAttribute("points", `${sx},${sy} ${sx},${ty} ${tx},${ty}`);
          dot.setAttribute("cx", tx);
          dot.setAttribute("cy", ty);
          line.style.opacity = "1";
          dot.style.opacity = "1";
        }
      });

      if (running) raf = requestAnimationFrame(frame);
    };

    // 画面に入っている間だけ描く
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!e.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(sectionRef.current);
    window.addEventListener("resize", resize);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      scene.dispose();
    };
  }, []);

  return (
    <section ref={sectionRef} className="colony" aria-label="T.HASE">
      <div ref={stageRef} className="colony__stage">
        <canvas ref={glRef} className="colony__gl" aria-hidden="true" />
        <div ref={veilRef} className="colony__veil" aria-hidden="true" />
        <canvas ref={logoRef} className="colony__logo" role="img" aria-label="T.HASE" />
        <svg ref={svgRef} className="colony__lines" aria-hidden="true">
          {SKILLS.map((s, i) => (
            <g key={s.id}>
              <polyline ref={(el) => (lineRefs.current[i] = el)} className="colony__line" />
              <circle ref={(el) => (dotRefs.current[i] = el)} className="colony__dot" r="2.5" />
            </g>
          ))}
        </svg>
        <div ref={personaRef} className="persona" aria-label="T.HASE について">
          {PERSONA.map((w) => (
            <span
              key={w.t}
              className={`persona__w ${w.ink ? `ink-${w.ink}` : ""}`}
              style={{ left: `${w.x}%`, top: `${w.y}%`, fontSize: personaSize(w) }}
              data-text={w.t}
            >
              {w.cap && <small className="persona__cap">{w.cap}</small>}
              {w.t}
            </span>
          ))}
        </div>
        <section ref={profileRef} className="prof" aria-label="プロフィール">
          <dl className="prof__body">
            {PROFILE.map((r) => (
              <div key={r.k} className={`prof__row prof__row--${r.k}`}>
                <dt>{r.k}</dt>
                <dd>
                  {r.secondary ? (
                    <>
                      <span>{r.v}</span>
                      <span className="prof__name-jp">{r.secondary}</span>
                    </>
                  ) : (
                    r.v.split("|").map((part, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && <br className="spBr" />}
                        {part}
                      </React.Fragment>
                    ))
                  )}
                  {r.note && <small className="prof__note">{r.note}</small>}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <div
          ref={iconsRef}
          className="colony__icons"
          style={{ left: `${isSp ? BLOG.sp : BLOG.pc}%` }}
        >
          <Link to={BLOG.to} className="blogIcon">
            <span className="blogIcon__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32">
                <path d="M7 5h13l5 5v17H7z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M20 5v5h5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M11 15h10M11 19h10M11 23h6" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
            <span className="blogIcon__label">BLOG</span>
          </Link>
          <Link to="/play/" className="blogIcon">
            <span className="blogIcon__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M10 8h12c3 0 5 2 6 6l1.5 7a3 3 0 0 1-5 3L20 20H12l-4.5 4a3 3 0 0 1-5-3L4 14c1-4 3-6 6-6Z" />
                <path d="M7 14.5h7M10.5 11v7" />
                <circle cx="20" cy="16" r="1.5" fill="currentColor" stroke="none" />
                <circle cx="24" cy="13" r="1.5" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="blogIcon__label">GAME</span>
          </Link>
          <button
            type="button"
            className="blogIcon"
            aria-label="ページの先頭へ戻る"
            onClick={() => scrollToY(0)}
          >
            <span className="blogIcon__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32">
                <path d="M8 18l8-8 8 8M16 10v15M8 6h16" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
            <span className="blogIcon__label" aria-hidden="true">TOP</span>
          </button>
        </div>
        <nav className="colony__skills" aria-label="T.HASE の特徴">
          {SKILLS.map((s, i) => {
            const x = isSp ? s.sp : s.pc;
            return (
              <div
                key={s.id}
                className={`colony__slot is-${s.pos}`}
                // 右側の窓は、画面の右端から 24px 以上離す（幅の狭い PC で右が切れないように）
                style={{ left: isSp ? `${x}%` : `min(${x}%, calc(100% - var(--hud-w) - 24px))` }}
              >
                <SkillPanel
                  s={s}
                  shown={shown[i]}
                  panelRef={(el) => (panelRefs.current[i] = el)}
                  textRef={(el) => (textRefs.current[i] = el)}
                />
              </div>
            );
          })}
        </nav>
        <p ref={hintRef} className="colony__hint">
          Scroll
        </p>
      </div>
    </section>
  );
}

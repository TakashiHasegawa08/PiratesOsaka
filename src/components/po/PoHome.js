// =========================================================
// 株式会社PO トップページ（1ページ構成）
//   ヘッダー → KV（既存の描線ロゴ＋Be Unique.）→ ADVERTISE / APP / PROJECT / EVENT
//   → 制作方針（AI）→ CONTACT → フッター（会社情報）
//   右下：［お問い合わせ ↗］［↑］
//   各カードを押すと、同じページの上でモーダル（<dialog>）が開く
//
// 動きはさりげなく：
//   ・KV：ロゴが線で描かれたあと、Be Unique. が下からせり上がる。スクロールで本文が KV の上にかぶさる
//   ・見出し：英字が1文字ずつマスクの下からせり上がる。上の罫線が左から引かれる（KV の製図ガイドの見立て）
//   ・カード：少しずつ時間差で現れる。マウスを乗せると画像がわずかに寄る
//   ・制作方針：スクロールに合わせて文字が薄いグレーから墨色に染まっていく
// =========================================================
import React, { useCallback, useEffect, useRef, useState } from "react";
import KVDraw from "../KVDraw";
import Lenis from "lenis";
import TopPageBG from "../TopPageBG"; // 旧サイトから引き継いだ背景（ペンが細い線を描いていく）
import ContactForm from "../ContactForm";
import { SECTIONS, NAV, AI_POLICY, COMPANY, MEMBERS } from "../../data/poItems";
import "./po.scss";

const THASE_URL = "https://t-hase.p-o.ltd";

// 画面に入ったら一度だけ is-in を付ける
function useInView(options = { threshold: 0.2 }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return undefined;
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

// 文字を1文字ずつ span に分ける（せり上がりの時間差用）
//   accent：先頭から何文字をピンクにするか
const SplitChars = ({ text, className = "", accent = 0 }) => (
  <span className={`split ${className}`} aria-label={text}>
    {Array.from(text).map((c, i) => (
      <span className="split__mask" key={i} aria-hidden="true">
        <span className={`split__ch${i < accent ? " is-accent" : ""}`} style={{ "--d": `${i * 0.035}s` }}>
          {c === " " ? " " : c}
        </span>
      </span>
    ))}
  </span>
);

// ---- ヘッダー：ロゴとハンバーガーは常に表示。メニューは画面いっぱいに開く ----
function Header() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.__poLenis?.stop();
    window.addEventListener("keydown", onKey);
    return () => {
      window.__poLenis?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className={`poHeader${solid ? " is-solid" : ""}${open ? " is-open" : ""}`} id="top">
      <a href="#top" className="poHeader__logo" aria-label="株式会社PO トップへ" onClick={() => setOpen(false)}>
        <img src="/img/PO_rogo_251216.svg" alt="" />
      </a>
      <button
        type="button"
        className="poBurger"
        aria-expanded={open}
        aria-controls="poMenu"
        aria-label={open ? "メニューを閉じる" : "メニューを開く"}
        onClick={() => setOpen((v) => !v)}
      >
        <i />
        <i />
        <i />
      </button>
      {/* PC：メニューは右側だけ。外側を押すと閉じる */}
      <div className="poMenu__scrim" onClick={() => setOpen(false)} aria-hidden="true" />
      <nav id="poMenu" className="poMenu" aria-label="メインメニュー" aria-hidden={!open}>
        <ul>
          {NAV.map((n, i) => (
            <li key={n.href} style={{ "--i": i }}>
              <a href={n.href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
                <span className="poMenu__en">{n.label}</span>
                <span className="poMenu__ja">{n.ja}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="poMenu__foot">
          <span>株式会社PO</span>
          <a href="https://t-hase.p-o.ltd/" target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>
            T.HASE <span aria-hidden="true">↗</span>
          </a>
        </p>
      </nav>
    </header>
  );
}

// ---- KV：既存の描線ロゴ（KVDraw）＋コンセプト ----
function Kv() {
  return (
    <section className="poKv" aria-label="Be Unique.">
      <div className="poKv__sticky">
        <div className="poKv__canvas">
          <KVDraw />
        </div>
        <div className="poKv__copy">
          <h1 className="poKv__title">
            <SplitChars text="Be Unique." className="split--unique" accent={2} />
          </h1>
          <p className="poKv__sub">ちょっと変わった、面白いものをつくる。</p>
          {/* リード文：旧サイトの紹介文がベース */}
          <p className="poKv__lead">
            株式会社POは、広告・アプリ・プロジェクト・イベントを手がけるクリエイティブエージェンシーです。
            「かっこいい」や「使いやすい」にくわえて、見る人の記憶に残る、ちょっと変わった、面白いものを。
            遊び心とアイデアを大切に、面白そうな方向が見えたら、すぐに試します。
          </p>
        </div>
        <span className="poKv__scroll" aria-hidden="true">
          <i />
          Scroll
        </span>
      </div>
    </section>
  );
}

// ---- カードのサムネイル ----
function Visual({ item, big = false }) {
  if (item.image) {
    return <img className="visual__img" src={item.image} alt="" loading="lazy" />;
  }
  if (item.icon) {
    return (
      <span className="visual__iconWrap" style={{ background: item.tint }}>
        <img className="visual__icon" src={item.icon} alt="" loading="lazy" />
      </span>
    );
  }
  // 画像なし：ロゴの製図ガイドのような円と十字に、タイトルを置く
  return (
    <span className={`visual__blank${big ? " is-big" : ""}`} style={{ "--tint": item.tint || "#231815" }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="34" />
        <circle cx="50" cy="50" r="17" />
        <path d="M0 50H100M50 0V100" />
      </svg>
      <span>{item.title}</span>
    </span>
  );
}

// 「押すと詳しく見られる」ことを伝える小さなアイコン（ページ最初のサムネイルにだけ付ける）
//   指先がトンと押す動きと、そこから広がる波紋。一度でもモーダルを開いたら消える
function ClickHint() {
  return (
    <span className="clickHint" aria-hidden="true">
      <span className="clickHint__ripple" />
      <span className="clickHint__ripple is-2" />
      <svg className="clickHint__hand" viewBox="0 0 24 24">
        <path d="M9 11.2V4.6a1.6 1.6 0 0 1 3.2 0v5.2l.1-.9a1.5 1.5 0 0 1 3 .2v1.1l.1-.5a1.5 1.5 0 0 1 2.9.5v1.3a1.4 1.4 0 0 1 2.7.6v3.3c0 3.6-2.5 6.1-6 6.1h-1.2c-2 0-3.4-.8-4.6-2.4l-3-4.2a1.5 1.5 0 0 1 2.3-1.9z" />
      </svg>
      <span className="clickHint__label" />
    </span>
  );
}

function Card({ item, index, onOpen, hint = false }) {
  return (
    <li className="card" style={{ "--i": index }}>
      <button type="button" className="card__btn" aria-haspopup="dialog" onClick={(e) => onOpen(item, e.currentTarget)}>
        <span className="card__visual">
          <Visual item={item} />
          <span className="card__type">{item.type}</span>
          {hint && <ClickHint />}
        </span>
        <span className="card__title">{item.title}</span>
      </button>
    </li>
  );
}

// ---- 活動ごとのセクション ----
function Section({ s, onOpen, hint = false }) {
  const [ref, inView] = useInView({ threshold: 0.12 });
  return (
    <section id={s.id} ref={ref} className={`poSec${inView ? " is-in" : ""}`} aria-labelledby={`${s.id}-title`}>
      <span className="guide" aria-hidden="true">
        <i className="guide__mark" />
        <i className="guide__mark" />
      </span>
      <div className="poSec__head">
        <h2 className="poSec__en" id={`${s.id}-title`}>
          <SplitChars text={s.en} />
        </h2>
        <p className="poSec__cat">{s.cat}</p>
      </div>
      <p className="poSec__copy">{s.copy}</p>
      <ul className="cards">
        {s.items.map((item, i) => (
          <Card key={item.title + i} item={item} index={i} onOpen={onOpen} hint={hint && i === 0} />
        ))}
      </ul>
      {s.scope && (
        <div className="scope">
          <p className="scope__lead">{s.scope.lead}</p>
          <ul className="scope__areas">
            {s.scope.areas.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <a className="scope__link" href="#contact">
            制作事例のご相談はお問い合わせから <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </section>
  );
}

// ---- 詳細モーダル ----
function Detail({ item, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (item && !d.open) d.showModal();
    if (!item && d.open) d.close();
  }, [item]);

  // 背景（ダイアログの外側）を押したら閉じる
  const onClick = (e) => {
    if (e.target === ref.current) onClose();
  };

  return (
    <dialog ref={ref} className="detail" onClose={onClose} onClick={onClick} aria-labelledby="detail-title">
      {item && (
        <div className="detail__inner" key={item.title}>
          <button type="button" className="detail__close" onClick={onClose}>
            閉じる <span aria-hidden="true">×</span>
          </button>
          <div className="detail__visual">
            <Visual item={item} big />
          </div>
          <div className="detail__body">
            <p className="detail__type">{item.type}</p>
            <h3 className="detail__title" id="detail-title">
              {item.title}
            </h3>
            <p className="detail__text">{item.text || "概要は準備中です。"}</p>
            {item.links && item.links.length > 0 && (
              <ul className="detail__links">
                {item.links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer">
                      {l.label} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

// ---- 制作方針：スクロールに合わせて文字が染まる ----
function AiPolicy() {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setP(1);
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 見出しの上端が画面の 85% → 35% に来るまでで 0 → 1
      setP(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const chars = Array.from(AI_POLICY.title);
  return (
    <section className="poAi" aria-labelledby="ai-title">
      <span className="guide is-static" aria-hidden="true">
        <i className="guide__mark" />
        <i className="guide__mark" />
      </span>
      {/* ほかの活動と扱いを変える：方眼の上の、四隅にトンボのある注記のような枠 */}
      <div className="poAi__box">
        <i className="poAi__corner" aria-hidden="true" />
        <i className="poAi__corner" aria-hidden="true" />
        <i className="poAi__corner" aria-hidden="true" />
        <i className="poAi__corner" aria-hidden="true" />
        <h2 className="poAi__title" id="ai-title" ref={ref} aria-label={AI_POLICY.title.replace("\n", "")}>
          {chars.map((c, i) => {
            const t = Math.min(1, Math.max(0, p * (chars.length + 4) - i));
            if (c === "\n") return <br key={i} />;
            return (
              <span key={i} aria-hidden="true" style={{ "--t": t }}>
                {c}
              </span>
            );
          })}
        </h2>
        <div className="poAi__body" style={{ opacity: 0.25 + p * 0.75 }}>
          {AI_POLICY.body.map((b, i) => (
            <p key={i}>{b}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- メンバー ----
function Members() {
  const [ref, inView] = useInView({ threshold: 0.15 });
  return (
    <section id="member" ref={ref} className={`poSec poMember${inView ? " is-in" : ""}`} aria-labelledby="member-title">
      <span className="guide" aria-hidden="true">
        <i className="guide__mark" />
        <i className="guide__mark" />
      </span>
      <div className="poSec__head">
        <h2 className="poSec__en" id="member-title">
          <SplitChars text="MEMBER" />
        </h2>
        <p className="poSec__cat">メンバー</p>
      </div>
      <p className="poSec__copy">2人のチームで、考えるところからつくるところまで。</p>
      <ul className="members">
        {MEMBERS.map((m, i) => (
          <li key={m.name} className="member" style={{ "--i": i }}>
            <div className="member__photo">
              <img src={m.photo} alt="" loading="lazy" />
            </div>
            <div className="member__body">
              <p className="member__role">{m.role}</p>
              <p className="member__name">
                {m.name}
                <span>{m.nameEn}</span>
              </p>
              <p className="member__text">{m.text}</p>
              {m.links.length > 0 && (
                <ul className="member__links">
                  {m.links.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer">
                        {l.label} <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---- お問い合わせ ----
function Contact() {
  const [ref, inView] = useInView({ threshold: 0.15 });
  return (
    <section id="contact" ref={ref} className={`poSec poContact${inView ? " is-in" : ""}`} aria-labelledby="contact-title">
      <span className="guide" aria-hidden="true">
        <i className="guide__mark" />
        <i className="guide__mark" />
      </span>
      <div className="poSec__head">
        <h2 className="poSec__en" id="contact-title">
          <SplitChars text="CONTACT" />
        </h2>
        <p className="poSec__cat">制作・企画のご相談</p>
      </div>
      <div className="poContact__grid">
        <p className="poSec__copy">
          まだ形になっていない相談でも大丈夫です。
          <br />
          「こんなことできる？」から、気軽にどうぞ。
        </p>
        <ContactForm />
      </div>
    </section>
  );
}

// ---- フッター ----
function Footer() {
  return (
    <footer className="poFooter">
      <div className="poFooter__top">
        <p className="poFooter__word" aria-hidden="true">
          <span>Be</span> Unique.
        </p>
        <img className="poFooter__logo" src="/img/PO_rogo_251216.svg" alt="株式会社PO" />
      </div>
      <dl className="poFooter__company">
        {COMPANY.map((c) => (
          <div key={c.k}>
            <dt>{c.k}</dt>
            <dd>{c.v}</dd>
          </div>
        ))}
      </dl>
      <div className="poFooter__bottom">
        <a href={THASE_URL} target="_blank" rel="noopener noreferrer">
          代表 長谷川崇の個人サイト（T.HASE） <span aria-hidden="true">↗</span>
        </a>
        <small>© {new Date().getFullYear()} PO Co., Ltd.</small>
      </div>
    </footer>
  );
}

// ---- 右下固定：お問い合わせ／ページ先頭へ ----
function QuickLinks() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <aside className={`quick${shown ? " is-shown" : ""}`} aria-label="問い合わせとページ移動">
      <a className="quick__contact" href="#contact" aria-label="お問い合わせ">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
          <path d="M3.5 6.5 12 13l8.5-6.5" />
        </svg>
        <span>CONTACT</span>
      </a>
      <a className="quick__top" href="#top" aria-label="ページの先頭に戻る">
        ↑
      </a>
    </aside>
  );
}

export default function PoHome() {
  const [current, setCurrent] = useState(null);
  const opener = useRef(null);
  const mainRef = useRef(null);
  const [bgOn, setBgOn] = useState(false);

  // 背景の線は、本文が KV を覆いきってから出す（KV の上には重ねない）
  useEffect(() => {
    const onScroll = () => {
      const m = mainRef.current;
      if (m) setBgOn(m.getBoundingClientRect().top <= 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // PC だけ慣性スクロール（マウス・トラックパッドのとき。タッチと「動きを減らす」設定では使わない）
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return undefined;
    const lenis = new Lenis({
      lerp: 0.09, // 小さいほどゆったり止まる
      wheelMultiplier: 1,
      anchors: true, // ページ内リンク（#advertise など）もなめらかに
      prevent: (node) => !!node.closest && !!node.closest("dialog"), // モーダルの中は普通にスクロール
    });
    window.__poLenis = lenis;
    let id = requestAnimationFrame(function raf(t) {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      delete window.__poLenis;
    };
  }, []);

  // モーダルを開いている間は、うしろのページを止める
  useEffect(() => {
    if (current) window.__poLenis?.stop();
    else window.__poLenis?.start();
  }, [current]);

  useEffect(() => {
    document.title = "株式会社PO";
    document.body.classList.add("po-page");
    return () => document.body.classList.remove("po-page");
  }, []);

  // 一度でもモーダルを開いたら、最初のサムネイルの「押せます」アイコンを消す
  const [hinted, setHinted] = useState(false);
  const open = useCallback((item, el) => {
    opener.current = el;
    setCurrent(item);
    setHinted(true);
  }, []);
  const close = useCallback(() => {
    setCurrent(null);
    // 閉じたら、開いたカードにフォーカスを戻す
    requestAnimationFrame(() => opener.current && opener.current.focus({ preventScroll: true }));
  }, []);

  return (
    <div className="po">
      <Header />
      <Kv />
      <main className="po__main" ref={mainRef}>
        <div className={`poBg${bgOn ? " is-on" : ""}`} aria-hidden="true">
          <TopPageBG />
        </div>
        {SECTIONS.map((s, si) => (
          <Section key={s.id} s={s} onOpen={open} hint={si === 0 && !hinted} />
        ))}
        <AiPolicy />
        <Members />
        <Contact />
      </main>
      <Footer />
      <QuickLinks />
      <Detail item={current} onClose={close} />
    </div>
  );
}

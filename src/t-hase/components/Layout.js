import React, { useEffect, useRef, useState } from "react";
import ArrowOut from "./ArrowOut";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo";
import Warp from "./Warp";
import { initSmoothScroll, scrollToY } from "../lib/smoothScroll";

// no と ja はスマホのメニューでだけ表示（番号はトップのスキル表示とそろえる）
//   end：トップ（/）は、ほかのページにいるときに選択中にならないように
//   トップ：どのページから押しても、着地したあとの場面へ（冒頭のロゴへは、着地の場面の「TOP」ボタンで戻る）
const NAV = [
  { to: "/", label: "Top", no: "00", ja: "トップ", end: true },
  { to: "/music", label: "Music", no: "01", ja: "音楽" },
  { to: "/illustration", label: "Illustration", no: "02", ja: "イラストレーション" },
  { to: "/personality", label: "Personality", no: "03", ja: "パーソナリティ" },
  { to: "/web", label: "Web & App", no: "04", ja: "WEBサイト・アプリ" },
  { to: "/blog", label: "Blog", no: "05", ja: "ブログ" },
  { to: "/play/", label: "Game", no: "06", ja: "おまけ" },
];

// トップページの、縦穴の一番下（キャラクターが着地した場面）へ移る
//   3D の部分は後から読み込まれるので、出てくるまで待つ（最大 3 秒）
const scrollToLanding = (tries = 0) => {
  if (window.location.pathname !== "/") return;
  const sec = document.querySelector(".colony:not(.colony--loading)");
  if (!sec) {
    if (tries < 60) setTimeout(() => scrollToLanding(tries + 1), 50);
    return;
  }
  const top = sec.getBoundingClientRect().top + window.scrollY;
  scrollToY(top + sec.offsetHeight - window.innerHeight);
};

// メニューの1行（番号・英字・日本語）
const NavLabel = ({ n }) => (
  <>
    <span className="navItem__no">{n.no}</span>
    <span className="navItem__en" data-text={n.label}>
      {n.label}
    </span>
    <span className="navItem__ja">{n.ja}</span>
  </>
);

// トップの冒頭（ロゴの場面）では、ヘッダーのロゴとメニューを隠しておき、降下が始まったらフワッと出す
//   進み具合は ColonyIntro と同じ数え方（セクションの先頭 0 → 最後まで 1）
const HEADER_IN = 0.13; // ロゴの粒が散りきって、カメラが降り始めるところ
const useOpening = (pathname) => {
  const [opening, setOpening] = useState(pathname === "/");
  useEffect(() => {
    if (pathname !== "/") {
      setOpening(false);
      return undefined;
    }
    const update = () => {
      const sec = document.querySelector(".colony:not(.colony--loading)");
      if (!sec) {
        setOpening(true); // 3D の読み込み中
        return;
      }
      const r = sec.getBoundingClientRect();
      setOpening(-r.top / (r.height - window.innerHeight) < HEADER_IN);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);
  return pathname === "/" && opening;
};

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const opening = useOpening(location.pathname);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  // Esc キーで閉じる
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`siteHeader ${open ? "is-open" : ""}${opening && !open ? " is-opening" : ""}`}>
      <Link
        to="/"
        className="siteHeader__name"
        aria-label="T.HASE トップへ"
        onClick={(e) => {
          if (location.pathname !== "/") return;
          e.preventDefault();
          setOpen(false);
          scrollToLanding();
        }}
      >
        <Logo />
      </Link>
      <button
        type="button"
        className="siteHeader__menuBtn"
        aria-expanded={open}
        aria-controls="siteNav"
        onClick={() => setOpen((v) => !v)}
      >
        {/* 上の線 → MENU / CLOSE → 下の線 の縦積み。開くと線の長さと色が入れかわる */}
        <i className="menuBtn__bar menuBtn__bar--top" aria-hidden="true" />
        <span className="menuBtn__label">{open ? "Close" : "Menu"}</span>
        <i className="menuBtn__bar menuBtn__bar--bottom" aria-hidden="true" />
      </button>
      {/* PC：メニューは右側だけ。外側の暗い部分を押すと閉じる */}
      <div className="siteHeader__scrim" onClick={() => setOpen(false)} aria-hidden="true" />
      <nav id="siteNav" className="siteHeader__nav" aria-label="サイト内">
        <p className="siteHeader__navHead" aria-hidden="true">
          <span>NAV_SYS</span>
          <i />
          <span>T.HASE</span>
        </p>
        <ul>
          {NAV.map((n, i) => (
            <li key={n.to} className="navItem" style={{ "--i": i }}>
              {n.hash ? (
                <Link to={n.to}>
                  <NavLabel n={n} />
                </Link>
              ) : (
                <NavLink
                  to={n.to}
                  end={n.end}
                  onClick={(e) => {
                    // すでにトップにいるときにトップを押したら、着地の場面へ
                    if (n.end && location.pathname === "/") {
                      e.preventDefault();
                      setOpen(false);
                      scrollToLanding();
                    }
                  }}
                >
                  <NavLabel n={n} />
                </NavLink>
              )}
            </li>
          ))}
          {/* 会社へのリンク：ロゴと社名のカードにして、ほかのメニューと分ける */}
          <li className="navItem siteHeader__company" style={{ "--i": NAV.length }}>
            <a href="https://p-o.ltd/" target="_blank" rel="noopener noreferrer">
              <img className="company__logo" src="/img/po_logo.svg" alt="" />
              <span className="company__text">
                <span className="company__cap">COMPANY</span>
                <span className="company__name">株式会社PO</span>
                <span className="company__desc">クリエイティブエージェンシー</span>
              </span>
              <span className="company__arrow" aria-hidden="true"><ArrowOut /></span>
            </a>
          </li>
        </ul>
        <p className="siteHeader__navFoot" aria-hidden="true">
          SIGNAL <b>●</b> ONLINE
        </p>
      </nav>
    </header>
  );
}

// 右下の「先頭へ戻る」ボタン。少しスクロールしたら出てくる
function ToTop() {
  const [shown, setShown] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    // トップページでは出さない（着地の場面に、専用の「TOP」アイコンがある）
    const onScroll = () => setShown(window.scrollY > 480 && pathname !== "/");
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);
  const toTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollToY(0, !reduced);
  };
  return (
    <button
      type="button"
      className={`toTop ${shown ? "is-on" : ""}`}
      onClick={toTop}
      aria-label="ページの先頭へ戻る"
      tabIndex={shown ? 0 : -1}
    >
      <span className="toTop__arrow" aria-hidden="true" />
      <span className="toTop__label" aria-hidden="true">
        TOP
      </span>
    </button>
  );
}

// フッターのリンク（外部サイト・SNS）。href が空のものは表示しない
//   ※ X（Twitter）の URL はまだ。わかったら href に入れてください
const SOCIAL = [
  {
    key: "po",
    label: "株式会社PO",
    href: "https://p-o.ltd/",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    key: "x",
    label: "X（Twitter）",
    href: "",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: "instagram",
    label: "Instagram",
    href: "http://goo.gl/e8qFP6",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    key: "youtube",
    label: "YouTube",
    href: "https://x.gd/yDLUh",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
      </svg>
    ),
  },
];

function Footer() {
  return (
    <footer className="siteFooter">
      <ul className="siteFooter__social" aria-label="外部サイト・SNS">
        {SOCIAL.filter((s) => s.href).map((s) => (
          <li key={s.key}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
              {s.icon}
            </a>
          </li>
        ))}
      </ul>
      {/* コピーライト：押すと PO のサイトへ（見た目はただの文字のまま） */}
      <small className="siteFooter__copy">
        <a href="https://p-o.ltd/" target="_blank" rel="noopener noreferrer">
          © {new Date().getFullYear()} T.HASE / PO Inc.
        </a>
      </small>
    </footer>
  );
}

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  const prevPath = useRef(null);
  // PC だけ慣性スクロール
  useEffect(() => initSmoothScroll(), []);
  // ページを移ったら先頭へ。#profile など付きのリンクはその位置へ
  //   下層からトップに戻ったときは、縦穴の一番下（キャラクターが着地した場面）に戻す
  useEffect(() => {
    const from = prevPath.current;
    prevPath.current = pathname;
    if (pathname === "/" && from && from !== "/" && !hash) {
      scrollToLanding();
      return;
    }
    if (!hash) {
      scrollToY(0);
      return;
    }
    const t = setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY, true);
    }, 80);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return (
    <div className="site">
      <a className="skipLink" href="#main">
        本文へ移動
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <ToTop />
      <Warp />
    </div>
  );
}

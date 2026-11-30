import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { PlayerBar, usePlayer } from "./Player";
import Logo from "./Logo";

const NAV = [
  { to: "/music", label: "Music" },
  { to: "/illustration", label: "Illustration" },
  { to: "/blog", label: "Blog" },
];

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`siteHeader ${open ? "is-open" : ""}`}>
      <Link to="/" className="siteHeader__name" aria-label="T.HASE トップへ">
        <Logo />
      </Link>
      <button
        type="button"
        className="siteHeader__menuBtn"
        aria-expanded={open}
        aria-controls="siteNav"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id="siteNav" className="siteHeader__nav" aria-label="サイト内">
        <ul>
          {NAV.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to}>{n.label}</NavLink>
            </li>
          ))}
          <li className="siteHeader__company">
            <a href="https://p-o.ltd/">株式会社PO</a>
          </li>
        </ul>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="siteFooter">
      <p className="siteFooter__lead">
        Web・アプリ・広告制作のご依頼は
        <br />
        <a href="https://p-o.ltd/">株式会社PO</a> で承っています。
      </p>
      <div className="siteFooter__bottom">
        <ul>
          {NAV.map((n) => (
            <li key={n.to}>
              <Link to={n.to}>{n.label}</Link>
            </li>
          ))}
        </ul>
        <small>© {new Date().getFullYear()} T.HASE / PO Inc.</small>
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  const { current } = usePlayer();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`site ${current ? "has-player" : ""}`}>
      <a className="skipLink" href="#main">
        本文へ移動
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <PlayerBar />
    </div>
  );
}

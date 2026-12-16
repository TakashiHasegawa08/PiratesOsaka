// =========================================================
// 株式会社PO 下層ページの共通の枠（トップページと同じデザイン）
//   ・ヘッダー：ロゴ（トップへ）と、戻り先のリンクだけ。メニュー（グロナビ）は出さない
//   ・見出し：トップの各セクションと同じ、縦長の太い英字＋ピンクのペン先の線＋分類＋コピー
//   ・フッター：トップと同じ（Be Unique. ＋ロゴ＋会社概要）
//   使い方：<PoSubPage en="APPS" cat="アプリ" copy="……" back={{ to: "/app", label: "APPS" }}>中身</PoSubPage>
// =========================================================
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SplitChars } from "./PoHome";
import { COMPANY } from "../../data/poItems";
import "./po.scss";

export default function PoSubPage({ en, cat, copy, back, children, className = "" }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    document.body.classList.add("po-page");
    window.scrollTo(0, 0);
    // 開いた直後に見出しの文字がせり上がるように、少し遅らせて is-in を付ける
    const t = setTimeout(() => setShown(true), 60);
    return () => {
      clearTimeout(t);
      document.body.classList.remove("po-page");
    };
  }, []);

  return (
    <div className={`po poSub ${className}`}>
      <header className="poHeader is-solid is-shown poSub__header">
        <Link to="/" className="poHeader__logo" aria-label="株式会社PO トップへ">
          <img src="/img/PO_rogo_251216.svg" alt="" />
        </Link>
        {back && (
          <Link to={back.to} className="poSub__back">
            <span aria-hidden="true">←</span> {back.label}
          </Link>
        )}
      </header>

      <main className="poSub__main">
        <section className={`poSec poSub__sec${shown ? " is-in" : ""}`} aria-labelledby="sub-title">
          <span className="guide" aria-hidden="true">
            <i className="guide__mark" />
            <i className="guide__mark" />
          </span>
          <div className="poSec__head">
            <h1 className="poSec__en" id="sub-title">
              <SplitChars text={en} />
            </h1>
            {cat && <p className="poSec__cat">{cat}</p>}
          </div>
          {copy && <p className="poSec__copy">{copy}</p>}
          <div className="poSub__body">{children}</div>
        </section>
      </main>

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
          <small>© {new Date().getFullYear()} PO Co., Ltd.</small>
        </div>
      </footer>
    </div>
  );
}

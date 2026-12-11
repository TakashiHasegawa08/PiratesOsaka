// 下層ページ共通の見出し（サイバー風）
//   ・上に小さな管理番号の行（02 / MUSIC と横に伸びる線）
//   ・大きな英字の見出し：光の線が左から右へ走り、その後ろから文字が現れる → 最後に色ずれが一瞬走る
//   ・日本語の小見出しとリード文
//   使い方：<PageTitle no="01" en="Music" ja="音楽" lead="……" />
import React from "react";

export default function PageTitle({ no, en, ja, lead, children }) {
  return (
    <header className="pageTitle">
      <p className="pageTitle__meta" aria-hidden="true">
        <span className="pageTitle__no">{no}</span>
        <span className="pageTitle__slash">/</span>
        <span>{en.toUpperCase()}</span>
        <i className="pageTitle__rule" />
        <span className="pageTitle__sys">SYS.OK</span>
      </p>
      <div className="pageTitle__enWrap">
        <h1 className="pageTitle__en" data-text={en.toUpperCase()}>
          {en.toUpperCase()}
        </h1>
        {/* 文字が現れる境目を走る光の線 */}
        <span className="pageTitle__scan" aria-hidden="true" />
      </div>
      <p className="pageTitle__ja">{ja}</p>
      {lead && <p className="pageTitle__lead">{lead}</p>}
      {children}
    </header>
  );
}

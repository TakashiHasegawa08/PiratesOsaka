// 実績の概要モーダル（URL は変えない）
//   画像を押すと実際のページを別タブで開く。同じ大項目の前後の実績に移れる
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GROUPS, WORKS, groupItems } from "../../data/works";
import { THASE_URL } from "../ExternalRedirect";

const linkUrl = (l) => (l.thase ? `${THASE_URL}${l.thase}` : l.url);

export default function WorkModal({ slug, group, onChange, onClose }) {
  const w = WORKS[slug];
  const list = groupItems(group);
  const idx = list.indexOf(slug);
  // 大項目の外の実績（ORB から開いた Music Night など）は、その実績が属する大項目名を出す
  const ownGroup =
    idx >= 0 ? group : GROUPS.find((g) => g.subs.some((s) => s.items.includes(slug)))?.key || group;
  const groupLabel = GROUPS.find((g) => g.key === ownGroup)?.label;
  const [back, setBack] = useState(null); // 「〇〇に戻る」の戻り先
  const closeRef = useRef(null);
  const boxRef = useRef(null);
  const main = w.links && w.links[0];

  const prev = () => onChange(list[(idx - 1 + list.length) % list.length]);
  const next = () => onChange(list[(idx + 1) % list.length]);

  // 開いている間は背景をスクロールさせない。閉じたら元のボタンにフォーカスを戻す
  useEffect(() => {
    const opener = document.activeElement;
    const y = window.scrollY;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${sbw}px`;
    closeRef.current && closeRef.current.focus();
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      window.scrollTo(0, y);
      opener && opener.focus && opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (list.length > 1 && idx >= 0 && e.key === "ArrowLeft") prev();
      if (list.length > 1 && idx >= 0 && e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slug]);

  // 実績を切り替えたら中身を先頭から見せる
  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = 0;
  }, [slug]);

  const visual = w.image || w.thumb;

  // セクションの重なり順に閉じ込められないよう、body の直下に出す
  return createPortal(
    <div className="workModal" role="dialog" aria-modal="true" aria-label={`${w.title} の概要`} onClick={onClose}>
      <div className="workModal__box" ref={boxRef} onClick={(e) => e.stopPropagation()} key={slug}>
        {main ? (
          <a className="workModal__visual" href={linkUrl(main)} target="_blank" rel="noopener noreferrer">
            {visual ? <img src={visual} alt={w.title} /> : <span className="workModal__dummy" />}
            <span className="workModal__hint">{main.label} ↗</span>
          </a>
        ) : (
          <div className="workModal__visual">
            {visual ? <img src={visual} alt={w.title} /> : <span className="workModal__dummy" />}
          </div>
        )}

        <div className="workModal__body">
          <p className="workModal__cat">{groupLabel}</p>
          <h3 className="workModal__title">{w.title}</h3>
          <p className="workModal__text">{w.text}</p>
          {w.role && <p className="workModal__role">Role：{w.role.join(" / ")}</p>}

          {w.sections && (
            <ul className="workModal__sections">
              {w.sections.map((s) => (
                <li key={s.label}>
                  <h4>{s.label}</h4>
                  <p>{s.text}</p>
                  {s.link && (
                    <a href={s.link.url} target="_blank" rel="noopener noreferrer">
                      {s.link.label} ↗
                    </a>
                  )}
                  {s.work && (
                    <button
                      type="button"
                      className="workModal__inner"
                      onClick={() => {
                        setBack(slug);
                        onChange(s.work);
                      }}
                    >
                      {WORKS[s.work].title} の概要を見る
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {w.links && w.links.length > 0 && (
            <div className="workModal__links">
              {w.links.map((l) => (
                <a key={l.label} href={linkUrl(l)} target="_blank" rel="noopener noreferrer" className="pillBtn">
                  <span>{l.label} ↗</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="workModal__nav">
          {back && back !== slug ? (
            <button
              type="button"
              onClick={() => {
                onChange(back);
                setBack(null);
              }}
            >
              {WORKS[back].title} に戻る
            </button>
          ) : list.length > 1 && idx >= 0 ? (
            <>
              <button type="button" onClick={prev}>前へ</button>
              <span>
                {idx + 1} / {list.length}
              </span>
              <button type="button" onClick={next}>次へ</button>
            </>
          ) : (
            <span />
          )}
          <button type="button" ref={closeRef} onClick={onClose} className="workModal__close">
            閉じる
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

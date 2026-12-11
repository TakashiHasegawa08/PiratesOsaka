// トップページの Works セクション
//   大項目（Advertise など）> 小項目（Graphic など：概要文＋正方形サムネイル）
//   サムネイルを押すとモーダルで実績の概要を表示（ページは移動しない）
import React, { useState } from "react";
import { GROUPS, WORKS, CONTACT_NOTE } from "../../data/works";
import { SplitReveal, useInViewOnce } from "./motion";
import WorkModal from "./WorkModal";

function Thumb({ slug, index, onOpen }) {
  const w = WORKS[slug];
  return (
    <li className="workThumb" style={{ "--i": index }}>
      <button type="button" onClick={() => onOpen(slug)} aria-label={`${w.title} の概要を開く`}>
        <span className="workThumb__img">{w.thumb && <img src={w.thumb} alt="" loading="lazy" />}</span>
        <span className="workThumb__title">{w.title}</span>
      </button>
    </li>
  );
}

function SubBlock({ sub, onOpen }) {
  const [ref, inView] = useInViewOnce({ threshold: 0.2 });
  return (
    <div ref={ref} className={`workSub ${inView ? "is-in" : ""} ${sub.label ? "" : "workSub--solo"}`}>
      <div className="workSub__head">
        {sub.label && <h4 className="workSub__label">{sub.label}</h4>}
        <p className="workSub__text">{sub.text}</p>
      </div>
      <div className="workSub__body">
        {sub.items.length > 0 && (
          <ul className="workSub__thumbs">
            {sub.items.map((slug, i) => (
              <Thumb key={slug} slug={slug} index={i} onOpen={(s) => onOpen(s, sub.groupKey)} />
            ))}
          </ul>
        )}
        {sub.contactNote && (
          <p className="workSub__note">
            {CONTACT_NOTE}
            <a href="#form">お問い合わせ</a>ください。
          </p>
        )}
      </div>
    </div>
  );
}

export default function WorksSection() {
  const [open, setOpen] = useState(null); // { slug, group }

  return (
    <section id="works" className="worksSection">
      <div className="contents_inner">
        <div className="worksSection__head">
          <SplitReveal text="Works" className="worksHeading" />
          <p className="worksSection__lead">
            広告・アプリ・自主プロジェクト・イベント。
            <br className="PC-only" />
            株式会社POがつくってきたものです。
          </p>
        </div>

        {GROUPS.map((g) => (
          <div className="workGroup" key={g.key} id={`works-${g.key}`}>
            <h3 className="workGroup__label">{g.label}</h3>
            {g.subs.map((s) => (
              <SubBlock
                key={s.key}
                sub={{ ...s, groupKey: g.key }}
                onOpen={(slug, group) => setOpen({ slug, group })}
              />
            ))}
          </div>
        ))}
      </div>

      {open && (
        <WorkModal
          slug={open.slug}
          group={open.group}
          onChange={(slug) => setOpen((o) => ({ ...o, slug }))}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}

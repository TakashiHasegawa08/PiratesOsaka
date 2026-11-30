// カテゴリーの切り替えタブ＋実績カードの一覧（トップと /works で共通）
import React, { useLayoutEffect, useRef, useState } from "react";
import { CATEGORIES, works, categoryLabel } from "../../data/works";
import { RevealImage, WipeLink } from "./motion";

function FilterTabs({ value, onChange, options }) {
  const barRef = useRef(null);
  const [ind, setInd] = useState({ left: 0, right: 0, dir: 1 });
  const prevIndex = useRef(0);

  // 選択中のタブに合わせてインジケーターを伸び縮みさせる（TABS & MENU MORPH）
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const place = () => {
      const idx = options.findIndex((o) => o.key === value);
      const btn = bar.querySelectorAll("button")[idx];
      if (!btn) return;
      const left = btn.offsetLeft;
      const right = bar.clientWidth - (btn.offsetLeft + btn.offsetWidth);
      const dir = idx >= prevIndex.current ? 1 : -1;
      prevIndex.current = idx;
      setInd({ left, right, dir });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [value, options.length]);

  return (
    <div className="worksTabs" ref={barRef} role="tablist" aria-label="カテゴリー">
      <u
        className={`worksTabs__ind ${ind.dir > 0 ? "to-right" : "to-left"}`}
        style={{ left: ind.left, right: ind.right }}
        aria-hidden="true"
      />
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          role="tab"
          aria-selected={value === o.key}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function WorkCard({ work, index }) {
  return (
    <li className="workCard" style={{ "--i": index }}>
      <WipeLink to={`/works/${work.slug}`} className="workCard__link">
        <RevealImage src={work.image} alt="" className="workCard__img" delay={(index % 3) * 0.08} />
        <div className="workCard__meta">
          <span>{categoryLabel(work.category)}</span>
          {work.client && <span>{work.client}</span>}
        </div>
        <h3 className="workCard__title">{work.title}</h3>
        <p className="workCard__sub">{work.subtitle}</p>
      </WipeLink>
    </li>
  );
}

export default function WorksGrid({ limit }) {
  const [cat, setCat] = useState("all");
  // 実績があるカテゴリーだけタブに出す
  const options = CATEGORIES.filter((c) => c.key === "all" || works.some((w) => w.category === c.key));
  const list = works.filter((w) => cat === "all" || w.category === cat);
  const shown = limit ? list.slice(0, limit) : list;

  return (
    <div className="worksGrid">
      <FilterTabs value={cat} onChange={setCat} options={options} />
      {/* key を変えて、切り替えのたびにカードを順番に入れ直す（STAGGER） */}
      <ul className="worksGrid__list" key={cat}>
        {shown.map((w, i) => (
          <WorkCard key={w.slug} work={w} index={i} />
        ))}
      </ul>
    </div>
  );
}

import React, { useCallback, useEffect, useRef, useState } from "react";
import StretchType from "../components/StretchType";
import { fetchIllustrations, featured } from "../lib/wp";
import usePageTitle from "../lib/usePageTitle";

const PER_PAGE = 24;

export default function Illustration() {
  usePageTitle("Illustration");
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(-1); // 拡大表示中の作品

  useEffect(() => {
    setLoading(true);
    fetchIllustrations({ page, perPage: PER_PAGE })
      .then(({ data, totalPages }) => {
        const mapped = data
          .map((p) => ({ id: p.id, thumb: featured(p, "medium"), title: p.title?.rendered }))
          .filter((p) => p.thumb);
        setItems((prev) => [...prev, ...mapped]);
        setTotalPages(totalPages);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="page page--illust">
      <header className="pageHead">
        <StretchType text="Illustration" />
      </header>

      {error && <p className="notice">イラストを読み込めませんでした。時間をおいて再読み込みしてください。</p>}

      <ul className="illustGrid">
        {items.map((item, i) => (
          <li key={item.id}>
            <button type="button" onClick={() => setIndex(i)} aria-label="拡大して見る">
              <img src={item.thumb.src} alt={item.thumb.alt} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      <div className="loadMore">
        {loading && <p className="notice">読み込み中…</p>}
        {!loading && page < totalPages && (
          <button type="button" className="textBtn" onClick={() => setPage((p) => p + 1)}>
            さらに表示する
          </button>
        )}
      </div>

      {index >= 0 && (
        <Lightbox items={items} index={index} onChange={setIndex} onClose={() => setIndex(-1)} />
      )}
    </div>
  );
}

function Lightbox({ items, index, onChange, onClose }) {
  const item = items[index];
  const closeRef = useRef(null);
  const prev = useCallback(() => onChange((index - 1 + items.length) % items.length), [index, items.length]);
  const next = useCallback(() => onChange((index + 1) % items.length), [index, items.length]);

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current && closeRef.current.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      opener && opener.focus && opener.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, onClose]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="イラストの拡大表示" onClick={onClose}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={item.thumb.full} alt={item.thumb.alt} />
        {item.thumb.alt && <figcaption>{item.thumb.alt}</figcaption>}
      </figure>
      <div className="lightbox__ctrl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={prev}>前へ</button>
        <span>
          {index + 1} / {items.length}
        </span>
        <button type="button" onClick={next}>次へ</button>
        <button type="button" ref={closeRef} onClick={onClose}>閉じる</button>
      </div>
    </div>
  );
}

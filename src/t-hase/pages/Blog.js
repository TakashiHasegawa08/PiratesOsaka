import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import StretchType from "../components/StretchType";
import { fetchCategories, fetchPosts, featured, decode, plainText, formatDate, postCategories } from "../lib/wp";
import usePageTitle from "../lib/usePageTitle";

export default function Blog() {
  usePageTitle("Blog");
  const [params, setParams] = useSearchParams();
  const catParam = params.get("category"); // slug（旧サイトの数値IDにも対応）
  const page = Math.max(1, Number(params.get("page")) || 1);

  const [categories, setCategories] = useState(null);
  const [posts, setPosts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  const activeCat =
    categories && catParam
      ? categories.find((c) => c.slug === catParam || String(c.id) === catParam)
      : null;

  useEffect(() => {
    if (catParam && categories === null) return; // カテゴリ一覧を待つ
    setLoading(true);
    setError("");
    fetchPosts({ page, perPage: 12, categoryId: activeCat?.id })
      .then(({ data, totalPages }) => {
        setPosts(data);
        setTotalPages(totalPages);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, catParam, categories]);

  const go = (next) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    setParams(p);
    window.scrollTo(0, 0);
  };

  return (
    <div className="page page--blog">
      <header className="pageHead">
        <StretchType text="Blog" />
      </header>

      {categories && categories.length > 0 && (
        <nav className="catNav" aria-label="カテゴリー">
          <button type="button" aria-pressed={!activeCat} onClick={() => go({ category: null, page: null })}>
            すべて
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c.id}
              aria-pressed={activeCat?.id === c.id}
              onClick={() => go({ category: c.slug, page: null })}
            >
              {c.name}
            </button>
          ))}
        </nav>
      )}

      {error && <p className="notice">記事を読み込めませんでした。時間をおいて再読み込みしてください。</p>}
      {!loading && !error && posts.length === 0 && <p className="notice">このカテゴリーの記事はまだありません。</p>}

      <ul className={`blogList ${loading ? "is-loading" : ""}`}>
        {posts.map((post) => {
          const img = featured(post, "medium_large");
          return (
            <li key={post.id}>
              <Link to={`/post/${post.slug}`} className="blogCard">
                <div className="blogCard__img">{img && <img src={img.src} alt="" loading="lazy" />}</div>
                <div className="blogCard__body">
                  <p className="blogCard__meta">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                    <span>{postCategories(post).map((c) => c.name).join(", ")}</span>
                  </p>
                  <h2>{decode(post.title.rendered)}</h2>
                  <p className="blogCard__excerpt">{plainText(post.excerpt.rendered).slice(0, 90)}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {totalPages > 1 && (
        <nav className="pager" aria-label="ページ送り">
          <button type="button" disabled={page <= 1} onClick={() => go({ page: page - 1 > 1 ? page - 1 : null })}>
            新しい記事
          </button>
          <span>
            {page} / {totalPages}
          </span>
          <button type="button" disabled={page >= totalPages} onClick={() => go({ page: page + 1 })}>
            古い記事
          </button>
        </nav>
      )}
    </div>
  );
}

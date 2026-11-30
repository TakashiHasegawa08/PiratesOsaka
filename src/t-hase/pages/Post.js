import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchPostBySlug, fetchAdjacentPosts, featured, decode, formatDate, postCategories } from "../lib/wp";
import usePageTitle from "../lib/usePageTitle";

export default function Post() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [adjacent, setAdjacent] = useState({ prev: null, next: null });
  const [status, setStatus] = useState("loading");
  usePageTitle(post ? decode(post.title.rendered) : "Blog");

  useEffect(() => {
    setStatus("loading");
    fetchPostBySlug(slug)
      .then((p) => {
        if (!p) return setStatus("notfound");
        setPost(p);
        setStatus("ok");
        fetchAdjacentPosts(p.date).then(setAdjacent).catch(() => {});
      })
      .catch(() => setStatus("error"));
  }, [slug]);

  if (status === "loading") return <p className="notice page">読み込み中…</p>;
  if (status !== "ok")
    return (
      <div className="page">
        <p className="notice">
          {status === "notfound" ? "記事が見つかりませんでした。" : "記事を読み込めませんでした。"}
          <Link to="/blog">ブログ一覧へ戻る</Link>
        </p>
      </div>
    );

  const img = featured(post);
  // YouTube・Vimeo の動画だけ横幅いっぱいの 16:9 にする。
  // Amazon リンクなど、それ以外の iframe は元のサイズのまま表示する
  const html = post.content.rendered.replace(/<iframe([^>]*)><\/iframe>/g, (tag, attrs) =>
    /youtube\.com|youtube-nocookie\.com|youtu\.be|player\.vimeo\.com/.test(attrs)
      ? `<div class="embed"><iframe${attrs}></iframe></div>`
      : tag,
  );

  return (
    <article className="page page--post">
      <header className="postHead">
        <p className="postHead__meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          {postCategories(post).map((c) => (
            <Link key={c.id} to={`/blog?category=${c.slug}`}>
              {c.name}
            </Link>
          ))}
        </p>
        <h1>{decode(post.title.rendered)}</h1>
      </header>
      {img && (
        <figure className="postHero">
          <img src={img.src} alt={img.alt} />
        </figure>
      )}
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

      <nav className="postNav" aria-label="前後の記事">
        {adjacent.next ? (
          <Link to={`/post/${adjacent.next.slug}`} className="postNav__item">
            <span>次の記事</span>
            {decode(adjacent.next.title.rendered)}
          </Link>
        ) : (
          <span />
        )}
        {adjacent.prev && (
          <Link to={`/post/${adjacent.prev.slug}`} className="postNav__item postNav__item--prev">
            <span>前の記事</span>
            {decode(adjacent.prev.title.rendered)}
          </Link>
        )}
      </nav>
      <Link className="moreLink" to="/blog">
        ブログ一覧へ戻る
      </Link>
    </article>
  );
}

// ページを移ったときに、タイトル・説明文・正式なURL（canonical）を今のページのものに差し替える（画面には何も出ない）
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE, SEO_PAGES } from "../data/seo";

const put = (selector, tag, attrs) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(tag);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
};
const drop = (selector) => document.head.querySelectorAll(selector).forEach((el) => el.remove());

export const setDescription = (text) =>
  put('meta[name="description"]', "meta", { name: "description", content: text });

// 存在しないページを検索に載せない
export const setNoindex = () => {
  drop('link[rel="canonical"]');
  put('meta[name="robots"]', "meta", { name: "robots", content: "noindex" });
};

const trim = (path) => path.replace(/\/+$/, "") || "/";

export default function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = SEO_PAGES.find((p) => trim(p.path) === trim(pathname));
    const isPost = /^\/post\/[^/]+\/?$/.test(pathname);
    if (!page && !isPost) {
      setNoindex();
      return;
    }
    drop('meta[name="robots"]');
    put('link[rel="canonical"]', "link", {
      rel: "canonical",
      href: SITE + (page ? page.path : trim(pathname)),
    });
    // ブログ記事のタイトルと説明文は、記事を読みこんだあとに Post.js が入れる
    if (page) {
      document.title = page.title;
      setDescription(page.description);
    }
  }, [pathname]);
  return null;
}

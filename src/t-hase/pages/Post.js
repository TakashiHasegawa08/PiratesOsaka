// 旧サイト（src/components/PostDetail.js）の動きをそのまま使い、見た目だけ t-hase 用にしたもの
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Sidebar from "../components/blog/Sidebar";
import { asset } from "../lib/asset";
import { setDescription, setNoindex } from "../components/Seo";

function PostDetail() {
  const { slug } = useParams(); // URLからslugを取得
  const [post, setPost] = useState(null); // 現在の投稿データ
  const [categories, setCategories] = useState([]); // 全カテゴリー
  const [loading, setLoading] = useState(true); // ローディング状態
  const [error, setError] = useState(null); // エラー状態
  const [prevPost, setPrevPost] = useState(null); // 前の投稿
  const [nextPost, setNextPost] = useState(null); // 次の投稿
  const [recommendedPosts, setRecommendedPosts] = useState([]);

  useEffect(() => {
    document.title = "Blog | T.HASE";
    fetchPost(); // 投稿を取得
    fetchCategories(); // 全カテゴリーを取得
  }, [slug]);

  const fetchPost = async () => {
    try {
      // 現在の投稿を取得
      const apiUrl = `https://p-o.ltd/wp-json/wp/v2/posts?_embed&slug=${slug}`;
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      if (data.length > 0) {
        const currentPost = data[0];
        setPost(currentPost); // 現在の投稿をセット
        // 検索結果に出るタイトルと説明文を、記事のものにする
        const title = decodeHtml(currentPost.title.rendered);
        const excerpt = decodeHtml((currentPost.excerpt?.rendered || "").replace(/<[^>]*>/g, ""))
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 120);
        document.title = `${title} | T.HASE`;
        setDescription(excerpt || `T.HASEのブログ「${title}」`);

        const currentDate = currentPost.date;

        // 前の投稿（現在より古い投稿を降順で1件取得）
        const prevRes = await fetch(
          `https://p-o.ltd/wp-json/wp/v2/posts?_embed&per_page=1&order=desc&orderby=date&before=${currentDate}`
        );
        const prevData = await prevRes.json();
        setPrevPost(prevData.length > 0 ? prevData[0] : null);

        // 次の投稿（現在より新しい投稿を昇順で1件取得）
        const nextRes = await fetch(
          `https://p-o.ltd/wp-json/wp/v2/posts?_embed&per_page=1&order=asc&orderby=date&after=${currentDate}`
        );
        const nextData = await nextRes.json();
        setNextPost(nextData.length > 0 ? nextData[0] : null);
        const excludeCategoryId = 17; // 「コラム_T.HASE」のカテゴリIDに置き換えてください
        const sameCategoryId = currentPost.categories.find(
          (id) => id !== excludeCategoryId
        );

        // 修正後
        if (sameCategoryId) {
          const recommendedRes = await fetch(
            `https://p-o.ltd/wp-json/wp/v2/posts?_embed&categories=${sameCategoryId}&per_page=2&orderby=date&order=desc&before=${currentPost.date}&exclude=${currentPost.id}`
          );
          const recommendedData = await recommendedRes.json();
          setRecommendedPosts(recommendedData);
        }
      } else {
        setError("Post not found.");
        setNoindex();
      }
    } catch (error) {
      console.error("Error fetching post:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      // 環境変数を削除し、API URL を直接指定
      const apiUrl = `https://p-o.ltd/wp-json/wp/v2/categories?per_page=100`;
      console.log("Fetching categories from:", apiUrl); // デバッグ用

      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };
  const decodeHtml = (html) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

  if (loading) {
    return (
      <div>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div>Error: {error}</div>
      </div>
    );
  }

  const thumbnailUrl =
    post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
    asset("/img/postDummy.jpg");

  const formattedDate = new Date(post.date).toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });

  const renderPostContent = () => {
    const content = post.content.rendered;

    // YouTube埋め込みをレスポンシブ対応に
    // （t-hase では YouTube・Vimeo だけを 16:9 の枠に入れ、Amazon リンクなどは元のサイズのまま）
    const responsiveContent = content.replace(/<iframe([^>]*)><\/iframe>/g, (tag, attrs) =>
      /youtube\.com|youtube-nocookie\.com|youtu\.be|player\.vimeo\.com/.test(attrs)
        ? `<div class="responsive-video"><iframe ${attrs}></iframe></div>`
        : tag,
    );

    return (
      <div
        className="bologContents"
        dangerouslySetInnerHTML={{ __html: responsiveContent }}
      />
    );
  };

  return (
    <div id="blogPage">

      <div className="contents_inner" id="blog">
        <div className="layout">
          <div className="postBox">
            <div className="">
              <h1 className="">{decodeHtml(post.title.rendered)}</h1>
              <div className="image-wrapper">
                <img
                  className="post-thumbnail"
                  src={thumbnailUrl}
                  alt={post.title.rendered || "No Image Available"}
                />
              </div>
              <p className="postDate">{formattedDate}</p>
              <p className="postCategory">
                {post._embedded?.["wp:term"]?.[0]?.map((category) => (
                  <Link
                    key={category.id}
                    to={`/blog?category=${category.id}`}
                    className="postCategoryLink"
                  >
                    {category.name}
                  </Link>
                )) || "未分類"}
              </p>
              {renderPostContent()}
              <div className="bottomNav">
                {/* おすすめ記事（同一カテゴリ） */}
                {recommendedPosts.length > 0 && (
                  <div className="recommendation">
                    <h4>おすすめの記事</h4>
                    <ul className="recommendWrap postNavigation">
                      {recommendedPosts.map((recPost) => (
                        <li key={recPost.id} className="link">
                          <Link to={`/post/${recPost.slug}`}>
                            {recPost.title.rendered}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 前後の投稿ナビゲーション */}
                <div className="postNavigation">
                  {prevPost && (
                    <Link
                      to={`/post/${prevPost.slug}`}
                      className="prevPost link"
                    >
                      &lt; 前の投稿: {prevPost.title.rendered}
                    </Link>
                  )}
                  {nextPost && (
                    <Link
                      to={`/post/${nextPost.slug}`}
                      className="nextPost link"
                    >
                      次の投稿: {nextPost.title.rendered} &gt;
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebarコンポーネントを使用 */}
          <Sidebar
            categories={categories}
            onCategoryClick={(category) =>
              console.log("Clicked category:", category)
            }
          />
        </div>
      </div>

    </div>
  );
}

export default PostDetail;

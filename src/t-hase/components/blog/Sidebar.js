// 旧サイト（src/components/Sidebar.js）の動きをそのまま使い、見た目だけ t-hase 用にしたもの
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

// カテゴリー一覧に出さないもの（WordPress のカテゴリー ID）。記事が増えたら外す
const HIDDEN_CATEGORIES = [52]; // ガジェット（記事1本）

function Sidebar({ categories }) {
  const navigate = useNavigate();
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("useEffect が実行されました");
    fetchFeaturedPosts();
  }, []);

  const fetchFeaturedPosts = async () => {
    try {
      console.log("API へリクエストを送信中...");
      const response = await fetch(
        "https://p-o.ltd/wp-json/custom/v1/featured-posts"
      );

      console.log("API レスポンスステータス:", response.status);
      if (!response.ok) {
        throw new Error(`Failed to fetch. Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("取得したデータ:", data);

      setFeaturedPosts(data);
    } catch (error) {
      console.error("Error fetching featured posts:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (category) => {
    navigate(`/blog?category=${category.id}`);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-section">
        <h4 className="sideTitle">
          <span className="sideTitle__en">CATEGORY</span>
          <span className="sideTitle__ja">カテゴリー</span>
        </h4>
        <ul className="tagWrap">
          {categories.filter((c) => !HIDDEN_CATEGORIES.includes(c.id)).map((category) => (
            <li key={category.id}>
              <button
                onClick={() => handleCategoryClick(category)}
                className="postCategoryLink"
              >
                {category.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-section">
        <h4 className="sideTitle">
          <span className="sideTitle__en">PICK UP</span>
          <span className="sideTitle__ja">注目の記事</span>
        </h4>
        {loading ? (
          <p>データ取得中...</p>
        ) : error ? (
          <p style={{ color: "red" }}>エラー: {error}</p>
        ) : featuredPosts.length === 0 ? (
          <p>注目の記事がありません。</p>
        ) : (
          <ul className="pickupWrap">
            {featuredPosts
              .filter(
                (post) => post.is_featured === "1" || post.is_featured === 1
              ) // "1" か 1 の両方に対応
              .map((post) => (
                <li key={post.id}>
                  <Link to={`/post/${post.slug}`}>{post.title}</Link>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Sidebar;

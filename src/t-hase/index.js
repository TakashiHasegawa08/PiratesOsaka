// t-hase.p-o.ltd（T.HASE 個人サイト）
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Seo from "./components/Seo";
import Home from "./pages/Home";
import Music from "./pages/Music";
import Illustration from "./pages/Illustration";
import Blog from "./pages/Blog";
import Post from "./pages/Post";
import Personality from "./pages/Personality";
import Lab from "./pages/Lab";
import NotFound from "./pages/NotFound";
import "@fontsource-variable/archivo/standard.css"; // 字幅（wdth）と太さ（wght）を動かせる可変フォント
import "./styles/main.scss";
import "./styles/legacy.scss"; // Music・イラスト・ブログ（旧サイトのレイアウト＋黒背景）
import "./styles/personality.scss"; // Personality（宇宙船の中）
import "./styles/lab.scss"; // WEBサイト・アプリ（未来の研究所）

const Game = React.lazy(() => import("./pages/Game"));

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/music" element={<Music />} />
        <Route path="/illustration" element={<Illustration />} />
        <Route path="/illustrationWorks" element={<Navigate to="/illustration" replace />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/post/:slug" element={<Post />} />
        <Route path="/personality" element={<Personality />} />
        <Route path="/web" element={<Lab />} />
        <Route
          path="/play/"
          element={
            <React.Suspense fallback={null}>
              <Game />
            </React.Suspense>
          }
        />
        {process.env.NODE_ENV !== "production" && <Route path="/game" element={<Navigate to="/play/" replace />} />}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Seo />
    </Layout>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<BrowserRouter><App /></BrowserRouter>);

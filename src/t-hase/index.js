// t-hase.p-o.ltd（T.HASE 個人サイト）
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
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

// Game（制作中・非公開）：開発サーバー（npm run start:thase）の /game でだけ開ける
//   本番ビルドにはコードも音源も入らない。公開するときは、この条件を外して、音源（private-thase/sounds）を public-thase/sounds へ移す
const Game = process.env.NODE_ENV !== "production" ? React.lazy(() => import("./pages/Game")) : null;

function App() {
  return (
    <BrowserRouter>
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
            {Game && (
              <Route
                path="/game"
                element={
                  <React.Suspense fallback={null}>
                    <Game />
                  </React.Suspense>
                }
              />
            )}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

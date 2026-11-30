// t-hase.p-o.ltd（T.HASE 個人サイト）
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { PlayerProvider } from "./components/Player";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Music from "./pages/Music";
import Illustration from "./pages/Illustration";
import Blog from "./pages/Blog";
import Post from "./pages/Post";
import NotFound from "./pages/NotFound";
import "@fontsource-variable/archivo/standard.css"; // 字幅（wdth）と太さ（wght）を動かせる可変フォント
import "./styles/main.scss";

function App() {
  return (
    <BrowserRouter>
      <PlayerProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/music" element={<Music />} />
            <Route path="/illustration" element={<Illustration />} />
            <Route path="/illustrationWorks" element={<Navigate to="/illustration" replace />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/post/:slug" element={<Post />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </PlayerProvider>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

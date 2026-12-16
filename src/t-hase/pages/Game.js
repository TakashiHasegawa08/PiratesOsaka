// t-hase の Game ページ（おまけ）：自分の曲で遊ぶリズムゲーム
import React, { Suspense, lazy } from "react";
import usePageTitle from "../lib/usePageTitle";
import "../styles/game.scss";

// 3D（Three.js）は重いので、別ファイルに分けて読み込む
const RhythmGame = lazy(() => import("../game/RhythmGame"));

export default function Game() {
  usePageTitle("Game");
  return (
    <div className="gamePage">
      <Suspense fallback={<div className="rg" />}>
        <RhythmGame />
      </Suspense>
    </div>
  );
}

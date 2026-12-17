// t-hase トップ：コロニーの縦穴を下る3D演出（ロゴ → キャラ着地 → スキル表示）
import React, { Suspense, lazy } from "react";

// 3D（Three.js）は重いので、別ファイルに分けて読み込む
const ColonyIntro = lazy(() => import("../colony/ColonyIntro"));

export default function Home() {
  return (
    <div className="home">
      {/* ロゴは画像（canvas）なので、検索エンジンと読み上げ用に文字の見出しを置く（画面には出ない） */}
      <h1 className="srOnly">T.HASE</h1>
      <Suspense fallback={<div className="colony colony--loading" />}>
        <ColonyIntro />
      </Suspense>
    </div>
  );
}

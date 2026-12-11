// t-hase トップ：コロニーの縦穴を下る3D演出（ロゴ → キャラ着地 → スキル表示）
import React, { Suspense, lazy, useEffect } from "react";

// 3D（Three.js）は重いので、別ファイルに分けて読み込む
const ColonyIntro = lazy(() => import("../colony/ColonyIntro"));

export default function Home() {
  useEffect(() => {
    document.title = "T.HASE";
  }, []);

  return (
    <div className="home">
      <Suspense fallback={<div className="colony colony--loading" />}>
        <ColonyIntro />
      </Suspense>
    </div>
  );
}

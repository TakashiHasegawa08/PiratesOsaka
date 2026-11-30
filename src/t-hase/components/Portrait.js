// 宣材写真（バストアップ）。public-thase/img/profile/portrait.webp に置くと表示される
import React, { useState } from "react";

export default function Portrait() {
  const [missing, setMissing] = useState(false);
  if (missing) {
    return (
      <div className="portrait portrait--empty" role="img" aria-label="T.HASE のポートレート（準備中）">
        <span>portrait.webp を<br />img/profile/ に配置</span>
      </div>
    );
  }
  return (
    <div className="portrait">
      <img
        src="/img/profile/portrait.webp"
        alt="T.HASE のポートレート"
        onError={() => setMissing(true)}
      />
    </div>
  );
}

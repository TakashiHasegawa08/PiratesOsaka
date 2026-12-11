// 好きなものガチャ
//   レバーを押すと、ドームが揺れてカプセルが落ち、パカッと割れて好きなものがひとつ出てくる
//   compact：トップページ用。機械は小さく、結果は画面の真ん中に大きく出す（数秒で消える／押しても消える）
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export const GACHA = [
  { cap: "好きな食べ物", t: "いくら" },
  { cap: "好きなお酒", t: "赤ワイン" },
  { cap: "好きなお酒", t: "日本酒" },
  { cap: "サポーター", t: "ガンバ大阪" },
  { cap: "", t: "フットサル" },
  { cap: "ベース担当", t: "ラガマフィン" },
  { cap: "バンド", t: "バンドヤロウ" },
  { cap: "YouTube", t: "ワタクシゴト" },
  { cap: "プロデュース", t: "Geminids2" },
  { cap: "原点", t: "藤子不二雄Ⓐ" },
  { cap: "育ち", t: "ジャンプ黄金世代" },
  { cap: "影響を受けた", t: "小室哲哉" },
  { cap: "見倒したい", t: "日本のドラマ" },
  { cap: "好きなドラマ", t: "グランメゾン東京" },
  { cap: "好きなドラマ", t: "王様のレストラン" },
  { cap: "いつか描きたい", t: "バンド・デシネ" },
  { cap: "中学・高校", t: "吹奏楽部" },
  { cap: "得意", t: "似顔絵" },
];

const CAPSULE_COLORS = ["#ff5aa8", "#9fd8ff", "#6dffb0", "#ffd36d", "#b58cff"];
const SHOW_MS = 3600; // compact：結果を出しておく時間

export default function Gacha({ compact = false }) {
  const [phase, setPhase] = useState("idle"); // idle → pull → drop → open
  const [prize, setPrize] = useState(null);
  const [color, setColor] = useState(CAPSULE_COLORS[0]);
  const [showBig, setShowBig] = useState(false);
  const [turn, setTurn] = useState(0);
  const last = useRef(-1);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pull = () => {
    if (phase === "pull" || phase === "drop") return;
    let i;
    do {
      i = Math.floor(Math.random() * GACHA.length);
    } while (i === last.current && GACHA.length > 1);
    last.current = i;
    setPrize(GACHA[i]);
    setColor(CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)]);
    setShowBig(false);
    setTurn((n) => n + 1);
    timers.current.forEach(clearTimeout);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const open = () => {
      setPhase("open");
      if (compact) {
        setShowBig(true);
        timers.current.push(setTimeout(() => setShowBig(false), SHOW_MS));
      }
    };
    if (reduced) {
      timers.current = [];
      open();
      return;
    }
    setPhase("pull");
    timers.current = [setTimeout(() => setPhase("drop"), 650), setTimeout(open, 1500)];
  };

  const machine = (
    <div className="gacha__machine">
      <div className="gacha__dome" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${6 + ((i * 29) % 76)}%`,
              top: `${34 + ((i * 47) % 50)}%`,
              background: CAPSULE_COLORS[i % CAPSULE_COLORS.length],
            }}
          />
        ))}
      </div>
      <div className="gacha__body">
        <span className="gacha__name">LIKES_DISPENSER</span>
        <button type="button" className="gacha__lever" onClick={pull} aria-label="好きなものガチャを引く">
          <span className="gacha__knob" aria-hidden="true" />
          <span className="gacha__pull">PULL</span>
        </button>
        <div className="gacha__tray" aria-hidden="true">
          <span className="gacha__capsule" style={{ "--c": color }}>
            <i />
            <i />
          </span>
        </div>
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className={`gacha gacha--compact is-${phase}`}>
        {/* 機械のどこを押しても引ける */}
        <div className="gacha__hit" onClick={pull} aria-hidden="true">
          {machine}
        </div>
        <span className="gacha__caption">好きなものガチャ</span>
        {typeof document !== "undefined" &&
          createPortal(
            <div
              className={`gachaBig${showBig ? " is-on" : ""}`}
              onClick={() => setShowBig(false)}
              aria-live="polite"
              role="status"
            >
              {prize && (
                <p className="gachaBig__prize" key={turn}>
                  {prize.cap && <small>{prize.cap}</small>}
                  <strong>{prize.t}</strong>
                </p>
              )}
            </div>,
            document.body
          )}
      </div>
    );
  }

  return (
    <div className={`gacha is-${phase}`}>
      {machine}
      <div className="gacha__result" aria-live="polite">
        {prize && phase === "open" ? (
          <p className="gacha__prize" key={turn}>
            {prize.cap && <small>{prize.cap}</small>}
            <strong>{prize.t}</strong>
          </p>
        ) : (
          <p className="gacha__hint">{phase === "idle" ? "レバーを引くと、好きなものがひとつ出てきます" : "……"}</p>
        )}
      </div>
    </div>
  );
}

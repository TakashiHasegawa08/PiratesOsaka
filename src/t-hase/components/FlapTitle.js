// 小見出しのアニメーション：空港や駅の「発車案内板（スプリットフラップ）」
//   ・画面に入ると、英字の1文字ずつがパタパタとめくれて、いろいろな文字を経てから正しい文字で止まる
//     （左の文字から順に止まっていく）
//   ・左のピンクの柱が下から伸び、下の目盛りの線が左から引かれ、最後に日本語がスッと現れる
//   ・「動きを減らす」設定では最初から止まった状態で出す
//   使い方：<FlapTitle en="HISTORY" ja="略歴" />（id を渡すと h2 に付く）
//   日本語が長いときは stack を付けると、日本語を英字の下の段に置く
import React, { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+";
const TICK = 55; // めくれる間隔（ms）
const rand = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

export default function FlapTitle({ en, ja, id, stack = false }) {
  const ref = useRef(null);
  const chars = en.split("");
  // 各文字：いま表示している文字と、めくれた回数（key にしてアニメーションを毎回やり直す）
  const [cells, setCells] = useState(() => chars.map((c) => ({ g: c === " " ? " " : "", n: 0 })));
  const [phase, setPhase] = useState("idle"); // idle → flipping → done

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setCells(chars.map((c) => ({ g: c, n: 0 })));
      setPhase("done");
      return undefined;
    }
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setPhase("flipping");
        // 文字 i は (i * 2) 回目から動き始め、(6 + i * 2) 回めくれたら正しい文字で止まる
        const startAt = chars.map((_, i) => i * 2);
        const stopAt = chars.map((_, i) => 6 + i * 3);
        let tick = 0;
        timer = setInterval(() => {
          tick += 1;
          let moving = false;
          setCells((prev) =>
            prev.map((cell, i) => {
              const c = chars[i];
              if (c === " ") return cell;
              if (tick < startAt[i]) {
                moving = true;
                return cell;
              }
              if (tick >= stopAt[i]) return cell.g === c ? cell : { g: c, n: cell.n + 1 };
              moving = true;
              return { g: rand(), n: cell.n + 1 };
            }),
          );
          if (!moving && tick > stopAt[stopAt.length - 1]) {
            clearInterval(timer);
            setPhase("done");
          }
        }, TICK);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
    // en が変わることはないので、最初の1回だけ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <h2 ref={ref} id={id} className={`ship__sub flapTitle is-${phase}${stack ? " is-stack" : ""}`} aria-label={`${en} ${ja}`}>
      <span className="flapTitle__en" aria-hidden="true">
        {cells.map((cell, i) =>
          chars[i] === " " ? (
            <i key={i} className="flap is-space" />
          ) : (
            <i key={i} className="flap" style={{ "--i": i }}>
              <b key={cell.n} className={cell.n ? "flap__c is-turn" : "flap__c"}>
                {cell.g || " "}
              </b>
            </i>
          ),
        )}
      </span>
      <em className="flapTitle__ja" aria-hidden="true">
        {ja}
      </em>
    </h2>
  );
}

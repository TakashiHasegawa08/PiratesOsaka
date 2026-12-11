// 画像が「横に細く切った帯」として、左右から交互にすべり込んで組み上がる
//   （Music のタイルとは別の手法。走査線のように1本ずつ差し込まれていく）
//   ・画面に入ったら、帯が上から順に、左右交互にすべり込む
//   ・帯のふちに水色の光の線が付いて、そろったら元の画像に切りかえる
//   ・delay で、並んだ画像ごとに出る順をずらせる
//   ・「視差効果を減らす」設定の人には、帯なしで普通に出す
import React, { useEffect, useRef, useState } from "react";

const N = 7; // 帯の本数
const STEP = 0.06; // 帯ごとの時間差（秒）
const DURATION = 0.55; // 1本の帯がすべり込む時間（秒）

export default function SliceImage({ src, alt, delay = 0 }) {
  const ref = useRef(null);
  const [state, setState] = useState("wait"); // wait → play → done

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("done");
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setState("play");
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (state !== "play") return undefined;
    const t = setTimeout(() => setState("done"), (delay + STEP * N + DURATION) * 1000 + 60);
    return () => clearTimeout(t);
  }, [state, delay]);

  return (
    <span ref={ref} className={`sliceImg is-${state}`}>
      <img src={src} alt={alt} />
      {state === "play" && (
        <span className="sliceImg__strips" aria-hidden="true">
          {Array.from({ length: N }, (_, i) => (
            <i
              key={i}
              className={`sliceImg__strip ${i % 2 ? "from-right" : "from-left"}`}
              style={{
                top: `${(i / N) * 100}%`,
                height: `${100 / N + 0.4}%`,
                backgroundImage: `url(${src})`,
                backgroundSize: `100% ${N * 100}%`,
                backgroundPosition: `0 ${(i / (N - 1)) * 100}%`,
                animationDelay: `${delay + i * STEP}s`,
                animationDuration: `${DURATION}s`,
              }}
            />
          ))}
        </span>
      )}
    </span>
  );
}

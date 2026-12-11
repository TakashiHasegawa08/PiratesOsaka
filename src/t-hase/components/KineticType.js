// 文字が踊る見出し：画面に入ると1文字ずつ回転しながら飛び出し、ピンクに裏返って、波のように揺れて止まる
import React, { useEffect, useRef, useState } from "react";

export default function KineticType({ text, as: Tag = "h2", className = "", id }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} id={id} className={`kinetic ${on ? "is-on" : ""} ${className}`} aria-label={text}>
      {Array.from(text).map((c, i) => (
        <span className="kinetic__mask" key={i} aria-hidden="true">
          <span className="kinetic__in" style={{ "--i": i }}>
            <span className="kinetic__ch">{c === " " ? " " : c}</span>
          </span>
        </span>
      ))}
    </Tag>
  );
}

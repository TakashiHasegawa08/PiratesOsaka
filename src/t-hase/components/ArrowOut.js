import React from "react";

// 外部リンクの矢印。文字の「↗」は iPhone などで絵文字になるため、SVG で描く。
// 色と大きさは、まわりの文字に合わせて変わる
export default function ArrowOut() {
  return (
    <svg
      viewBox="0 0 12 12"
      width="0.72em"
      height="0.72em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
      focusable="false"
      style={{ display: "inline-block", verticalAlign: "-0.02em", flex: "none" }}
    >
      <path d="M2 10 10 2M3.6 2H10v6.4" />
    </svg>
  );
}

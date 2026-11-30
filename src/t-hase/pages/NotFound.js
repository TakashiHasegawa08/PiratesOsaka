import React from "react";
import { Link } from "react-router-dom";
import usePageTitle from "../lib/usePageTitle";

export default function NotFound() {
  usePageTitle("ページが見つかりません");
  return (
    <div className="page">
      <p className="notice">
        お探しのページは見つかりませんでした。<Link to="/">トップへ戻る</Link>
      </p>
    </div>
  );
}

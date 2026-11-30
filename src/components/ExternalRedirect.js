// music・illustration・blog は t-hase.p-o.ltd（個人サイト）に移転。
// 旧URLに来た人を、同じ内容のページへ転送する（サーバー側の 301 が効かない場合の保険）
import { useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";

// ローカル（localhost で表示中）は npm run start:thase の http://localhost:3001 に向ける
const isLocal =
  typeof window !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
export const THASE_URL = isLocal ? "http://localhost:3001" : "https://t-hase.p-o.ltd";

export default function ExternalRedirect({ to }) {
  const { search } = useLocation();
  const params = useParams();
  useEffect(() => {
    const path = to.replace(/:(\w+)/g, (_, k) => encodeURIComponent(params[k] || ""));
    window.location.replace(`${THASE_URL}${path}${search}`);
  }, []);
  return null;
}

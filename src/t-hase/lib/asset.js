// 画像・音源はメインサイト（p-o.ltd）に置いたものを使う。
// 本番では "https://p-o.ltd" + パス、ローカルでは public/ からそのまま配信される。
const BASE = process.env.THASE_ASSET_BASE || "";

export const asset = (path) => (path && path.startsWith("/") ? BASE + encodeURI(path) : path);

export const isCrossOriginAssets = BASE.startsWith("http");

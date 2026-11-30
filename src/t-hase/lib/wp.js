// WordPress REST API（p-o.ltd）
const API = "https://p-o.ltd/wp-json/wp/v2";

async function get(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`読み込みに失敗しました（${res.status}）`);
  const totalPages = Number(res.headers.get("X-WP-TotalPages")) || 1;
  return { data: await res.json(), totalPages };
}

export const fetchPosts = ({ page = 1, perPage = 12, categoryId } = {}) =>
  get(
    `/posts?_embed&per_page=${perPage}&page=${page}` +
      (categoryId ? `&categories=${categoryId}` : ""),
  );

export const fetchPostBySlug = async (slug) => {
  const { data } = await get(`/posts?_embed&slug=${encodeURIComponent(slug)}`);
  return data[0] || null;
};

export const fetchAdjacentPosts = async (date) => {
  const [prev, next] = await Promise.all([
    get(`/posts?per_page=1&order=desc&orderby=date&before=${date}`),
    get(`/posts?per_page=1&order=asc&orderby=date&after=${date}`),
  ]);
  return { prev: prev.data[0] || null, next: next.data[0] || null };
};

export const fetchCategories = async () => {
  const { data } = await get(`/categories?per_page=100&hide_empty=true`);
  return data.filter((c) => c.slug !== "uncategorized");
};

export const fetchIllustrations = ({ page = 1, perPage = 24 } = {}) =>
  get(`/portfolio?_embed&per_page=${perPage}&page=${page}`);

// ---- 表示用ヘルパー ----
export const decode = (html = "") => {
  const el = document.createElement("textarea");
  el.innerHTML = html;
  return el.value;
};

export const plainText = (html = "") => decode(html.replace(/<[^>]+>/g, "")).trim();

export const featured = (post, size) => {
  const media = post?._embedded?.["wp:featuredmedia"]?.[0];
  if (!media) return null;
  const sized = size && media.media_details?.sizes?.[size]?.source_url;
  return { src: sized || media.source_url, full: media.source_url, alt: media.alt_text || "" };
};

export const postCategories = (post) => post?._embedded?.["wp:term"]?.[0] || [];

export const formatDate = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
};

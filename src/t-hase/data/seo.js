// 検索結果・SNS に出る、ページごとのタイトルと説明文
//   webpack.config.js（HTML の書き出し）と components/Seo.js（ページ移動時の更新）の両方で使うので、ここだけ直せばよい
//   ページを追加したら、ここに1件、public-thase/.htaccess に1行、public-thase/sitemap.xml に1件を足す
const SITE = "https://t-hase.p-o.ltd";
const OGP = { image: `${SITE}/img/ogp/ogp_thase.jpg`, imageHeight: 630 };

const SEO_PAGES = [
  {
    path: "/",
    filename: "index.html",
    title: "T.HASE｜音楽・イラスト・Web",
    description:
      "T.HASE（ティーハセ）の公式サイト。作詞・作曲・編曲を手がけたオリジナル楽曲、イラストレーション、Webサイト・アプリ制作、ブログを掲載しています。",
    ...OGP,
  },
  {
    path: "/music",
    filename: "music.html",
    title: "Music（音楽） | T.HASE",
    description: "T.HASEが手がけた楽曲を試聴・配信リンクからチェックできます♪",
    image: "https://p-o.ltd/img/music_img/T_HASE_music_works_OGP_bunner_1200_628px.jpg",
    imageHeight: 628,
  },
  {
    path: "/illustration",
    filename: "illustration.html",
    title: "Illustration（イラスト） | T.HASE",
    description: "T.HASEが描いたイラストレーションの作品一覧です。",
    ...OGP,
  },
  {
    path: "/personality",
    filename: "personality.html",
    title: "Personality（プロフィール） | T.HASE",
    description: "T.HASEのプロフィール。略歴や所属、好きなものなど、人となりを紹介します。",
    ...OGP,
  },
  {
    path: "/web",
    filename: "web.html",
    title: "Web & App（Webサイト・アプリ） | T.HASE",
    description: "T.HASEが手がけたWebサイトとアプリの制作実績です。",
    ...OGP,
  },
  {
    path: "/blog",
    filename: "blog.html",
    title: "Blog（ブログ） | T.HASE",
    description: "T.HASEのブログ。日々の雑記や、思いついたことを気ままに書いています。",
    ...OGP,
  },
  {
    path: "/play/",
    filename: "play.html",
    title: "Game（ゲーム） | T.HASE",
    description: "T.HASEのサイトのおまけ、ブラウザで遊べるミニゲームです。",
    ...OGP,
  },
];

module.exports = { SITE, SEO_PAGES };

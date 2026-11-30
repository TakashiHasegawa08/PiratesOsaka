// =========================================================
// Works（実績）データ
//   トップの Works セクション・/works 一覧・/works/:slug 詳細で共通して使う
//   並び順 = 表示順。category は CATEGORIES の key
// ---------------------------------------------------------
// 受託の制作事例を追加するときのひな形:
// {
//   slug: "orb-instagram",            // URL（/works/orb-instagram）
//   title: "ORB Instagram 運用",
//   category: "client",
//   client: "ORB",
//   year: "2026",
//   role: ["SNS運用", "撮影", "デザイン"],
//   image: "/img/works/orb.jpg",       // 横長 16:10 推奨
//   url: "https://www.instagram.com/...",
//   urlLabel: "Instagram を見る",
//   lead: "一覧に出る1〜2行の説明",
//   body: ["詳細ページの本文（段落ごと）"],
// },
// =========================================================

export const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "client", label: "Client" },
  { key: "app", label: "App" },
  { key: "web", label: "Web" },
  { key: "project", label: "Project" },
  { key: "event", label: "Event" },
];

export const works = [
  {
    slug: "guitap",
    title: "Guitap",
    subtitle: "スマホギター iPhoneアプリ",
    category: "app",
    role: ["企画", "デザイン", "iOS開発"],
    image: "/img/board_GT.jpg",
    url: "https://apps.apple.com/jp/app/guitap-pocket-guitar/id6773235836",
    urlLabel: "App Store で見る",
    lead: "iPhoneをギターのように構えて、画面の弦をタップ＆ストロークして演奏できるバーチャルギター。",
    body: [
      "Guitap（ギタップ）は、iPhoneをギターのように構え、画面の弦をタップ＆ストロークして演奏を楽しめるバーチャルギターアプリです。",
      "アコギ・エレキの音色やコード練習、チョーキングなど、多彩な演奏表現を手軽に楽しめます。",
    ],
  },
  {
    slug: "tasktime",
    title: "TaskTime",
    subtitle: "チームのためのタスク・スケジュール管理アプリ",
    category: "app",
    role: ["企画", "デザイン", "フロントエンド", "バックエンド"],
    image: "/img/board_TT.jpg",
    url: "https://tasktime.tech/trial/",
    urlLabel: "TaskTime を試す",
    lead: "タスクもスケジュールもガントチャートで一元管理。チームの予定と作業時間を見える化する無料ツール。",
    body: [
      "スケジュール×工数管理のカレンダーアプリ『TaskTime』。タスクもスケジュールも、ガントチャートで一元管理。チーム全体の予定と作業時間を「見える化」して、ムダを削減し効率を上げます。",
      "無料で使える、シンプルなのに高機能なタスク管理ツールです。",
    ],
    specs: [
      {
        label: "主な機能",
        items: [
          "プロジェクト／タスク登録＆編集（ガントチャート形式）",
          "担当者別の工数（時間）入力と集計",
          "管理者ダッシュボード、メンバーの招待と認証管理",
          "Firebase Authentication によるログイン",
        ],
      },
      {
        label: "フロントエンド",
        items: [
          "React",
          "React DnD によるドラッグ＆ドロップ",
          "react-datepicker による日付選択",
          "GSAP + ScrollTrigger によるアニメーション",
          "Three.js（@react-three/fiber）による3Dロゴ演出",
        ],
      },
      {
        label: "バックエンド",
        items: [
          "Firestore（リアルタイムデータベース）",
          "Authentication（Googleログイン）",
          "Cloud Functions（ユーザー作成・メール送信）",
          "Storage / Hosting",
        ],
      },
    ],
  },
  {
    slug: "buycycle",
    title: "BuyCycle",
    subtitle: "買い物リスト iPhoneアプリ",
    category: "app",
    role: ["企画", "デザイン", "iOS開発"],
    image: "/img/board_BC.jpg",
    url: "https://apps.apple.com/jp/app/buycycle/id6758200587",
    urlLabel: "App Store で見る",
    lead: "「買うもの」と「家にあるもの」を分けて管理できる、毎日の買い物のためのリストアプリ。",
    body: [
      "BuyCycle は、毎日の買い物をシンプルに管理できるリストアプリです。",
      "「買うもの」と「家にあるもの」を分けて管理でき、ボタン操作やドラッグ操作で直感的に整理できます。毎日の小さな買い物を、迷わず、ストレスなく。",
    ],
  },
  {
    slug: "world-music-charts",
    title: "World Music Charts",
    subtitle: "Webサイト",
    category: "web",
    role: ["企画", "デザイン", "開発"],
    image: "/img/board_WMC.jpg",
    url: "https://p-o.ltd/World-Music-Charts/",
    urlLabel: "サイトを見る",
    lead: "世界18か国の Apple Music Top 10 を地図から探索できるWebサイト。",
    body: [
      "世界18か国の Apple Music Top 10 を地図から探索できるWebサイトです。",
      "各国のランキングをたどりながら、楽曲やアーティストをチェック。世界で聴かれている音楽を通じて、まだ知らなかった一曲との出会いを楽しめます。",
    ],
  },
  {
    slug: "watakushigoto",
    title: "ワタクシゴト",
    subtitle: "YouTubeチャンネル",
    category: "project",
    role: ["企画", "撮影", "編集", "運営"],
    image: "/img/board_WM.jpg",
    url: "https://www.watakushigoto.work/",
    urlLabel: "ワタクシゴトを見る",
    lead: "「ワタシとシゴト」をテーマに、ゲストの仕事への想いを届けるインタビューチャンネル。",
    body: [
      "「ワタシとシゴト」をテーマに、ゲストの仕事への想いや人生のストーリーを「過去・いま・未来」の視点から届けるYouTubeチャンネルを制作・運営しています。",
    ],
  },
  {
    slug: "geminids2",
    title: "Geminids2",
    subtitle: "ガールズボーカルユニット",
    category: "project",
    role: ["トータルプロデュース", "作曲"],
    image: "/img/board_Gemi.jpg",
    url: "https://geminids2.com",
    urlLabel: "Geminids2 を見る",
    lead: "「宇宙でライブしたい！」がコンセプトのガールズボーカルユニット。",
    body: [
      "「宇宙でライブしたい！」がコンセプトのガールズボーカルユニット。T.HASE によるトータルプロデュースです。",
    ],
  },
  {
    slug: "pirates-books",
    title: "Pirates Books",
    subtitle: "出版",
    category: "project",
    role: ["発行"],
    image: "/img/board_PB.jpg",
    url: "https://piratesbooks.lovesick.jp/",
    urlLabel: "Pirates Books を見る",
    lead: "作家・編集者・発行者の3人のユニットでつくった本。",
    body: ["作家：黒澤優子、編集者：金川信亮、発行者：長谷川崇 によるユニットで本をつくりました。"],
  },
  {
    slug: "bandyarou",
    title: "バンドヤロウ",
    subtitle: "音楽ワークショップ",
    category: "event",
    role: ["企画", "運営"],
    image: "/img/board_BY.jpg",
    url: "https://tunagate.com/circle/225613",
    urlLabel: "イベントページを見る",
    lead: "初心者が気軽にバンド楽器に触れて楽しめる音楽ワークショップ。",
    body: [
      "初心者が気軽にバンド楽器に触れて楽しめる音楽ワークショップを開催しています。",
      "ギター、ベース、ピアノ、ドラムがそろった会場で、自由な演奏や簡単なセッションを楽しめます。楽器は用意しているため、手ぶらでも参加できます。",
    ],
  },
];

export const categoryLabel = (key) => CATEGORIES.find((c) => c.key === key)?.label || key;

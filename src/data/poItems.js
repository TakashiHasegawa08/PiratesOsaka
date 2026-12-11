// =========================================================
// 株式会社PO トップページの中身（1ページ構成）
//
//   SECTIONS：活動ごとの見出し・分類・コピーと、並べるカード
//   カード 1枚 = { type, title, text, image | icon, links }
//     type  : サムネイル左上の種目ラベル（例：Webサイト／iOSアプリ／自主企画）
//     image : 正方形サムネイル（横長の画像は中央で正方形に切りぬく）
//     icon  : アプリのアイコン（色の面の上に小さく置く）
//     tint  : アイコンや画像なしのときの面の色
//     links : モーダルに出すリンク [{ label, url }]（なければ出さない）
//   画像もアイコンもないものは、ロゴの製図ガイド風のダミーを出す
// =========================================================

export const SECTIONS = [
  {
    id: "advertise",
    en: "ADVERTISE",
    cat: "グラフィック・Web・映像",
    copy: "ひとつの企画から、もっと多くの表現を。",
    items: [
      {
        type: "Webサイト",
        title: "T.HASE",
        text: "代表・長谷川崇の個人サイト。スペースコロニーの縦穴を降りていく3Dのトップから、音楽・イラスト・ブログ・パーソナリティの各ページへ。",
        image: "/img/sq/sq_THASE.svg",
        links: [{ label: "Webサイトを見る", url: "https://t-hase.p-o.ltd/" }],
      },
      {
        type: "Webサイト",
        title: "Guitap ブランディングサイト",
        text: "ギターアプリ「Guitap」の魅力や使い方を紹介するブランドサイト。",
        image: "/img/sq/sq_GT.jpg",
        links: [{ label: "Webサイトを見る", url: "https://p-o.ltd/Guitap/" }],
      },
      {
        type: "Webサイト",
        title: "World Music Charts",
        text: "世界18か国の Apple Music Top 10 を、地図から探して聴けるWebサイト。",
        image: "/img/sq/sq_WMC.jpg",
        links: [{ label: "Webサイトを見る", url: "https://p-o.ltd/World-Music-Charts/" }],
      },
      {
        type: "映像・Webサイト",
        title: "ワタクシゴト",
        text: "ゲストの仕事への想いを「過去・いま・未来」で聞く YouTube インタビュー。撮影・編集・音楽を担当。",
        image: "/img/sq/sq_WM.jpg",
        links: [{ label: "ワタクシゴトを見る", url: "https://www.watakushigoto.work/" }],
      },
      {
        type: "Webサイト・SNS運用",
        title: "ORB",
        text: "池尻大橋・神泉の音楽バー ORB の公式サイト制作と、Instagram の運用（投稿の企画・撮影・運用）を担当しています。",
        image: "/img/sq/sq_ORB.jpg",
        links: [
          { label: "Webサイトを見る", url: "https://orb-music.com/" },
          { label: "Instagram を見る", url: "https://www.instagram.com/orb_musicbar/" },
        ],
      },
    ],
    // 掲載できない事例の代わりに、対応できる領域を文字で伝える
    scope: {
      lead: "誌面やグラフィックなど、ここに掲載できない実績もあります。",
      areas: ["チラシ・ポスター", "ロゴ", "イラスト", "Webサイト・LP", "Webバナー", "撮影・動画編集", "SNS運用"],
    },
  },
  {
    id: "app",
    en: "APP",
    cat: "アプリの企画・開発",
    copy: "日々の「こうしたい」を、アプリに。",
    items: [
      {
        type: "Webアプリ",
        title: "TaskTime",
        text: "制作や仕事にかかった時間を記録する工数管理アプリ。",
        image: "/img/sq/sq_TT.jpg",
        links: [{ label: "TaskTime を試す", url: "https://tasktime.tech/trial/" }],
      },
      {
        type: "iOSアプリ",
        title: "Guitap",
        text: "iPhone をギターのように構えて、画面の弦を弾いて演奏できるバーチャルギター。",
        icon: "/img/app/Gitap_icon.png",
        tint: "#231815",
        links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/guitap-pocket-guitar/id6773235836" }],
      },
      {
        type: "iOSアプリ",
        title: "BuyCycle",
        text: "「買うもの」と「家にあるもの」を分けて管理できる買い物リスト。",
        icon: "/img/app/BC_thumb_480px.png",
        tint: "#dfe7dc",
        links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/buycycle/id6758200587" }],
      },
      {
        type: "iOSアプリ",
        title: "DrinkCTRL",
        text: "",
        icon: "/img/app/DrinkCTRL_icon.png",
        tint: "#e7e1d6",
        links: [],
      },
      {
        type: "iOSアプリ",
        title: "Noir Calendar",
        text: "",
        icon: "/img/app/NoirCalendar_icon.png",
        tint: "#2b2523",
        links: [],
      },
      {
        type: "macOSアプリ",
        title: "MiniStick",
        text: "",
        icon: "/img/app/MiniStick_icon.png",
        tint: "#efe3c8",
        links: [],
      },
      {
        type: "iOSアプリ",
        title: "English Train-ing",
        text: "英語の構文を「見て・聞いて・書いて」学べる英語学習アプリ。1ページに1つの構文で、通勤中に片手で使えます。",
        image: "/img/sq/sq_EnglishTraining.png",
        links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/english-train-ing-%E8%8B%B1%E8%AA%9E%E5%AD%A6%E7%BF%92/id6819982126" }],
      },
    ],
  },
  {
    id: "project",
    en: "PROJECT",
    cat: "自主企画・共同プロジェクト",
    copy: "面白そう、から始める。",
    items: [
      {
        type: "自主企画",
        title: "ワタクシゴト",
        text: "「ワタシとシゴト」をテーマにした YouTube インタビューチャンネル。企画から撮影・編集・運営まで。",
        image: "/img/sq/sq_WM.jpg",
        links: [{ label: "ワタクシゴトを見る", url: "https://www.watakushigoto.work/" }],
      },
      {
        type: "音楽プロデュース",
        title: "Geminids2",
        text: "「宇宙でライブしたい！」がコンセプトのガールズボーカルユニット。楽曲制作を含めてトータルプロデュース。",
        image: "/img/sq/sq_Gemi.jpg",
        links: [
          { label: "公式サイトを見る", url: "https://geminids2.com" },
          { label: "T.HASE で楽曲を聴く", url: "https://t-hase.p-o.ltd/music" },
        ],
      },
      {
        type: "出版",
        title: "Pirates Books",
        text: "作家・編集者・発行者の3人でつくった本のレーベル。",
        image: "/img/sq/sq_PB.jpg",
        links: [{ label: "Pirates Books を見る", url: "https://piratesbooks.lovesick.jp/" }],
      },
    ],
  },
  {
    id: "event",
    en: "EVENT",
    cat: "イベントの企画・開催",
    copy: "人が集まるきっかけを、つくる。",
    items: [
      {
        type: "ワークショップ",
        title: "バンドヤロウ",
        text: "初心者が手ぶらでバンド楽器にさわれる音楽ワークショップ。",
        image: "/img/sq/sq_BY.jpg",
        links: [{ label: "イベントページを見る", url: "https://tunagate.com/circle/225613" }],
      },
      {
        type: "ライブイベント",
        title: "Music Night",
        text: "90年代の名曲をみんなで演奏するイベント。ORB を会場に開催しています。",
        image: "/img/sq/sq_MusicNight.jpg",
        links: [],
      },
    ],
  },
];

export const NAV = [
  { href: "#advertise", label: "Advertise", ja: "広告制作" },
  { href: "#app", label: "App", ja: "アプリ" },
  { href: "#project", label: "Project", ja: "プロジェクト" },
  { href: "#event", label: "Event", ja: "イベント" },
  { href: "#member", label: "Member", ja: "メンバー" },
  { href: "#contact", label: "Contact", ja: "お問い合わせ" },
];

export const AI_POLICY = {
  title: "クリエイトは、\nAIで加速する。", // \n で改行
  body: [
    "AIは、つくり手一人ひとりのスキルを補い、できることを広げます。これまでイメージにとどまっていたものを、より早く形に。ひとつのアイデアから、より多くの表現を試せるようになりました。",
    "AIの生成物は、発想を広げるためのラフや制作素材として扱います。広告などに使う素材は、著作権や利用条件を確認したうえで、つくり手が選び、編集し、企画の意図に沿った表現に仕上げます。",
  ],
};

// ▼ メンバー
export const MEMBERS = [
  {
    photo: "/img/PO_staff00.png",
    role: "Producer",
    name: "長谷川 崇",
    nameEn: "T.HASE",
    text: "代表。企画から、デザイン、Web・アプリ開発、音楽まで。創り人。",
    links: [
      { label: "T.HASE（個人サイト）", url: "https://t-hase.p-o.ltd/" },
      { label: "Geminids2", url: "https://geminids2.com" },
    ],
  },
  {
    photo: "/img/PO_staff01.png",
    role: "Creative Director",
    name: "ハンザキ",
    nameEn: "Hanzaki",
    text: "デザイナー。アートディレクションとグラフィックを担当。",
    links: [],
  },
];

export const COMPANY = [
  { k: "社名", v: "株式会社PO（旧社名：株式会社パイレーツ大阪）" },
  { k: "代表", v: "長谷川 崇" },
  { k: "設立", v: "2008年8月12日" },
  { k: "従業員", v: "2名" },
  { k: "事業内容", v: "Webサイト・アプリ制作／グラフィックデザイン／イラストレーション／広告の企画／音楽制作・プロデュース／出版／イベント制作／映像制作" },
];

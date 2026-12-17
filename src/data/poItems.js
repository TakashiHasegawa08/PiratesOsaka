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
    copy: "伝えたいことを、ワクワクする表現に。",
    items: [
      {
        type: "Webサイト",
        title: "T.HASE BASE",
        text: "近未来・サイバーをコンセプトにした、T.HASE（長谷川崇）のクリエイティブベース。3Dキャラクターや遊び心のある仕掛けを通じて、音楽・イラスト・Web・アプリの制作活動と人となりを紹介するサイトです。",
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
        image: "/img/sq/sq_ORB_renewal.jpg",
        links: [
          { label: "Webサイトを見る", url: "https://orb-music.com/" },
          { label: "Instagram を見る", url: "https://www.instagram.com/orb_musicbar/" },
        ],
      },
    ],
    // 掲載できない事例の代わりに、対応できる領域を文字で伝える
    scope: {
      title: "対応可能領域",
      groups: [
        {
          title: "グラフィックデザイン",
          lines: ["広告、イラストレーション、パンフレット、ロゴ、バナー ほか", "Adobe Illustrator / Photoshop / InDesign ほか"],
        },
        {
          title: "WEBサイト・アプリ制作",
          lines: ["HTML / CSS / JavaScript", "WordPress / PHP / React / Firebase / Shopify", "CMS構築、運用・保守 ほか"],
        },
        {
          title: "映像制作",
          lines: ["撮影・編集 ほか", "Adobe Premiere Pro / After Effects"],
        },
        {
          title: "音楽制作",
          lines: ["DTMによる楽曲制作ほか", "Ableton Live"],
        },
      ],
      note: "CodexやClaudeなどのAIツールも積極的に活用し、従来の制作手法と組み合わせることで、効率的かつ柔軟な制作体制を構築しています。",
      areas: ["チラシ・ポスター", "ロゴ", "イラスト", "Webサイト・LP", "Webバナー", "撮影・動画編集", "SNS運用"],
    },
  },
  {
    id: "app",
    en: "APP",
    cat: "アプリの企画・開発",
    copy: "暮らしに、仕事に、遊びに。アイデアをアプリに。",
    items: [
      {
        type: "iOSアプリ",
        title: "Guitap",
        text: "iPhone をギターのように構えて、画面の弦を弾いて演奏できるバーチャルギター。",
        icon: "/img/app/Gitap_icon.png",
        tint: "#ffffff",
        links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/guitap-pocket-guitar/id6773235836" }],
      },
      {
        type: "Webアプリ",
        title: "TaskTime",
        text: "制作や仕事にかかった時間を記録する工数管理アプリ。",
        details: [
          {
            title: "主な機能",
            items: [
              "プロジェクト／タスクの登録・編集（ガントチャート形式）",
              "担当者別の工数（時間）の入力と集計",
              "管理者ダッシュボード、メンバーの招待と認証管理",
              "Firebase Authentication を使ったログイン機能",
            ],
          },
          {
            title: "開発技術・要件｜フロントエンド：React",
            items: [
              "React DnD によるドラッグ＆ドロップ対応",
              "react-datepicker を用いた日付選択",
              "GSAP + ScrollTrigger によるアニメーション表現",
              "Three.js（@react-three/fiber）による3Dロゴ演出",
            ],
          },
          {
            title: "バックエンド：Firebase",
            items: [
              "Firestore：リアルタイムデータベース",
              "Authentication：Googleログイン対応",
              "Cloud Functions：管理者によるユーザー作成・メール送信処理",
              "Storage：アセット管理／Hosting：デプロイ先",
            ],
          },
        ],
        image: "/img/sq/sq_TT.jpg",
        links: [{ label: "TaskTime を試す", url: "https://tasktime.tech/trial/" }],
      },
      {
        type: "iOSアプリ",
        title: "English Train-ing",
        text: "英語の構文を「見て・聞いて・書いて」学べる英語学習アプリ。1ページに1つの構文で、通勤中に片手で使えます。",
        icon: "/img/app/EnglishMEMO_icon.png",
        tint: "#ffffff",
        links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/english-train-ing-%E8%8B%B1%E8%AA%9E%E5%AD%A6%E7%BF%92/id6819982126" }],
      },
      {
        type: "iOSアプリ",
        title: "BuyCycle",
        text: "「買うもの」と「家にあるもの」を分けて管理できる買い物リスト。",
        icon: "/img/app/BC_thumb_480px.png",
        tint: "#ffffff",
        links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/buycycle/id6758200587" }],
      },
      {
        type: "iOSアプリ",
        title: "DrinkCTRL",
        text: "飲んだお酒をタップして、毎日の飲酒量を手軽に記録。純アルコール量の自動計算や、設定した上限までの残り量の表示、週・月ごとのグラフで、飲酒習慣を見える化するアプリです。",
        icon: "/img/app/DrinkCTRL_icon.png",
        tint: "#ffffff",
        links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/drinkctrl/id6822582832" }],
      },
      {
        type: "iOSアプリ",
        title: "Noir Calendar",
        text: "黒を基調にした、シンプルで見やすいカレンダーアプリ。Appleのカレンダーと連携し、予定の確認・追加・編集に対応。日ごとの忙しさを濃淡で表示し、予定や空き時間をすっきり把握できます。",
        icon: "/img/app/NoirCalendar_icon.png",
        tint: "#ffffff",
        links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/noir-calendar/id6825145276" }],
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
        type: "トータルプロデュース",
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
    id: "music",
    en: "MUSIC",
    cat: "音楽制作",
    copy: "ことばも、メロディも、つくる。",
    items: [
      {
        type: "音楽制作",
        title: "楽曲・BGM制作",
        text: "作詞・作曲・編曲まで、ポップスを中心としたオリジナル楽曲を制作しています。動画や広告、イベントなどに合わせたBGMの制作にも対応。これまでの楽曲は、T.HASE のサイトで試聴できます。",
        details: [
          {
            title: "できること",
            items: [
              "ポップス：作詞・作曲・編曲",
              "BGM：動画・広告・イベントなどの用途に合わせた制作",
              "DTMによる打ち込み・音源制作（Ableton Live）",
            ],
          },
        ],
        image: "/img/sq/sq_THASE_black.svg",
        links: [{ label: "T.HASE で楽曲を聴く", url: "https://t-hase.p-o.ltd/music" }],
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
        links: [{ label: "イベントページを見る", url: "https://tunagate.com/circle/225613" }],
      },
    ],
  },
];

export const NAV = [
  { href: "#advertise", label: "Advertise", ja: "広告制作" },
  { href: "#app", label: "App", ja: "アプリ" },
  { href: "#project", label: "Project", ja: "プロジェクト" },
  { href: "#music", label: "Music", ja: "音楽制作" },
  { href: "#event", label: "Event", ja: "イベント" },
  { href: "#member", label: "Member", ja: "メンバー" },
  { href: "#company", label: "Company", ja: "会社概要" },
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
    photoLink: "https://t-hase.p-o.ltd/",
    role: "Producer",
    name: "T.HASE",
    nameEn: "長谷川 崇",
    text: "代表。創り人。",
    social: [
      { label: "X（Twitter）", icon: "x", url: "https://x.com/t_hase" },
      { label: "Instagram", icon: "instagram", url: "https://www.instagram.com/t.hase08/" },
    ],
    links: [
      { label: "T.HASE BASE", url: "https://t-hase.p-o.ltd/" },
      { label: "Music", url: "https://t-hase.p-o.ltd/music" },
      { label: "Illustration", url: "https://t-hase.p-o.ltd/illustration" },
    ],
  },
  {
    photo: "/img/PO_staff01.png",
    role: "Creative Director",
    name: "ハンザキ",
    nameEn: "Hanzaki",
    text: "デザイナー。",
    links: [],
  },
];

export const COMPANY = [
  { k: "社名", v: "株式会社PO（旧社名：株式会社パイレーツ大阪）" },
  { k: "代表", v: "長谷川 崇" },
  { k: "設立", v: "2008年8月12日" },
  { k: "従業員", v: "2名" },
  { k: "事業内容", v: "広告企画・制作／Webサイト・アプリ制作／グラフィックデザイン／イラストレーション／音楽制作・プロデュース／出版／イベント制作／映像制作 ほか" },
];

// =========================================================
// Works（実績）データ — トップページの Works セクションで使う
//
//   GROUPS : 大項目 > 小項目 の並びと、小項目の概要文
//            subs[].items に実績の slug を表示順に並べる（同じ実績を複数の小項目に入れてよい）
//   WORKS  : 実績1件ずつの中身（モーダルに出る内容）
//
// 画像
//   thumb : 一覧の正方形サムネイル（未設定ならグレーのダミー）
//   image : モーダルの横長画像（未設定なら thumb → ダミー）
// =========================================================

export const GROUPS = [
  {
    key: "advertise",
    label: "Advertise",
    subs: [
      {
        key: "graphic",
        label: "Graphic",
        text: "チラシやポスター、ロゴ、イラストなど、伝えたいことをひと目で届くかたちにします。",
        items: [],
        // 掲載できない実績が多いので、問い合わせへの案内を出す
        contactNote: true,
      },
      {
        key: "web",
        label: "Web",
        text: "Webサイトの企画からデザイン、開発、公開後の更新まで一貫して手がけます。",
        items: ["world-music-charts"],
      },
      {
        key: "video",
        label: "Video",
        text: "撮影素材の編集からテロップ、音楽まで。伝わるテンポの動画に仕上げます。",
        items: ["watakushigoto"],
      },
      {
        key: "promotion",
        label: "Promotion",
        text: "SNS運用、Webサイト、イベントを組み合わせて、お店やサービスの宣伝をまるごと支援します。",
        items: ["orb"],
      },
    ],
  },
  {
    key: "app",
    label: "App",
    subs: [
      {
        key: "app",
        label: null, // 小項目が1つだけなので名前は出さない
        text: "毎日の「ちょっと不便」を解消する、シンプルで手になじむアプリをつくっています。",
        items: ["guitap", "tasktime", "buycycle"],
      },
    ],
  },
  {
    key: "project",
    label: "Project",
    subs: [
      {
        key: "project",
        label: null,
        text: "依頼を待たずに、自分たちで企画して動かしているプロジェクトです。",
        items: ["watakushigoto", "geminids2", "pirates-books"],
      },
    ],
  },
  {
    key: "event",
    label: "Event",
    subs: [
      {
        key: "playing-music",
        label: "Playing music",
        text: "楽器にさわる、みんなで演奏する。音楽を「聴く」から「やる」に変えるイベントを企画・運営しています。",
        items: ["bandyarou", "music-night"],
      },
    ],
  },
];

export const CONTACT_NOTE = "掲載できない実績もございます。制作事例をご覧になりたい方は";

export const WORKS = {
  "world-music-charts": {
    title: "World Music Charts",
    text: "世界18か国の Apple Music Top 10 を、地図から探して聴けるWebサイト。国をたどりながら、まだ知らなかった一曲に出会えます。",
    role: ["企画", "デザイン", "開発"],
    image: "/img/board_WMC.jpg",
    links: [{ label: "サイトを見る", url: "https://p-o.ltd/World-Music-Charts/" }],
  },
  watakushigoto: {
    title: "ワタクシゴト",
    text: "「ワタシとシゴト」をテーマに、ゲストの仕事への想いを「過去・いま・未来」の視点から聞くYouTubeインタビューチャンネル。企画から撮影・編集・運営までを担当しています。",
    role: ["企画", "撮影", "編集", "運営"],
    image: "/img/board_WM.jpg",
    links: [{ label: "ワタクシゴトを見る", url: "https://www.watakushigoto.work/" }],
  },
  orb: {
    title: "ORB",
    text: "ORB の宣伝活動を、SNS運用・Webサイト・イベントの3つの面から継続して支援しています。お店を知ってもらうところから、足を運んでもらうところまで。",
    role: ["SNS運用", "Webサイト制作", "イベント企画"],
    image: null,
    links: [{ label: "ORB のサイトを見る", url: "https://orb-music.com/" }],
    // 横断的な取り組みを、領域ごとに分けて見せる
    sections: [
      { label: "SNS運用", text: "Instagram の投稿企画・撮影・運用を担当。" },
      { label: "Webサイト制作", text: "お店の情報を伝える公式サイトを制作。", link: { label: "サイトを見る", url: "https://orb-music.com/" } },
      { label: "イベント", text: "90年代の曲を演奏する「Music Night」を開催。", work: "music-night" },
    ],
  },
  guitap: {
    title: "Guitap",
    text: "iPhone をギターのように構えて、画面の弦をタップ＆ストロークして演奏できるバーチャルギター。アコギ・エレキの音色やコード練習、チョーキングまで楽しめます。",
    role: ["企画", "デザイン", "iOS開発"],
    image: "/img/board_GT.jpg",
    links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/guitap-pocket-guitar/id6773235836" }],
  },
  tasktime: {
    title: "TaskTime",
    text: "タスクもスケジュールもガントチャートで一元管理できる、チームのための工数管理アプリ。予定と作業時間を「見える化」して、ムダを減らします。",
    role: ["企画", "デザイン", "フロントエンド", "バックエンド"],
    image: "/img/board_TT.jpg",
    links: [{ label: "TaskTime を試す", url: "https://tasktime.tech/trial/" }],
  },
  buycycle: {
    title: "BuyCycle",
    text: "「買うもの」と「家にあるもの」を分けて管理できる買い物リストアプリ。ボタンやドラッグで直感的に整理できます。",
    role: ["企画", "デザイン", "iOS開発"],
    image: "/img/board_BC.jpg",
    links: [{ label: "App Store で見る", url: "https://apps.apple.com/jp/app/buycycle/id6758200587" }],
  },
  geminids2: {
    title: "Geminids2",
    text: "「宇宙でライブしたい！」がコンセプトのガールズボーカルユニット。楽曲制作を含め、T.HASE がトータルプロデュースしています。",
    role: ["トータルプロデュース", "作曲"],
    image: "/img/board_Gemi.jpg",
    links: [
      { label: "公式サイトを見る", url: "https://geminids2.com" },
      { label: "T.HASE で楽曲を聴く", url: "https://t-hase.p-o.ltd/music", thase: "/music" },
    ],
  },
  "pirates-books": {
    title: "Pirates Books",
    text: "作家・黒澤優子、編集者・金川信亮、発行者・長谷川崇の3人のユニットでつくった本。",
    role: ["発行"],
    image: "/img/board_PB.jpg",
    links: [{ label: "Pirates Books を見る", url: "https://piratesbooks.lovesick.jp/" }],
  },
  bandyarou: {
    title: "バンドヤロウ",
    text: "初心者が気軽にバンド楽器にさわれる音楽ワークショップ。ギター、ベース、ピアノ、ドラムがそろった会場で、手ぶらでセッションを楽しめます。",
    role: ["企画", "運営"],
    image: "/img/board_BY.jpg",
    links: [{ label: "イベントページを見る", url: "https://tunagate.com/circle/225613" }],
  },
  "music-night": {
    title: "Music Night",
    text: "90年代の名曲をみんなで演奏するイベント。ORB を会場に開催しています。",
    role: ["企画", "運営", "演奏"],
    image: null,
    links: [],
  },
};

// 大項目の中の実績（重複なし・表示順）。モーダルの「前へ／次へ」に使う
export const groupItems = (groupKey) => {
  const g = GROUPS.find((x) => x.key === groupKey);
  const seen = new Set();
  const list = [];
  g.subs.forEach((s) =>
    s.items.forEach((slug) => {
      if (!seen.has(slug)) {
        seen.add(slug);
        list.push(slug);
      }
    }),
  );
  return list;
};

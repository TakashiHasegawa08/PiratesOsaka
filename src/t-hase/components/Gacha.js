// 好きなものガチャ
//   レバーを押すと、ドームが揺れてカプセルが落ち、パカッと割れて好きなものがひとつ出てくる
//   compact：トップページ用。機械は小さく、結果は画面の真ん中に大きく出す（数秒で消える／押しても消える）
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export const GACHA = [
  { cap: "好きな曲", t: "虹（L'Arc〜en〜Ciel）" },
  { cap: "好きなドラマ", t: "ブレイキング・バッド" },
  { cap: "フットサルのプレースタイル", t: "守備からリズムをつくる" },
  { cap: "見倒したい", t: "日本のドラマ" },
  { cap: "プロデュース", t: "Geminids2" },
  { cap: "性分", t: "インドア派" },
  { cap: "好きなバンド", t: "Oasis" },
  { cap: "好きな作曲家", t: "ブラームス" },
  { cap: "好きな藤子不二雄作品", t: "怪物くん・プロゴルファー猿" },
  { cap: "一番読んだ本", t: "村上龍と坂本龍一 21世紀のEV.Cafe" },
  { cap: "得意かも", t: "似顔絵" },
  { cap: "好きなミュージシャン", t: "アリシア・キーズ" },
  { cap: "好きなスター・ウォーズ", t: "エピソード3・5・8" },
  { cap: "好きな芸人", t: "中川家" },
  { cap: "好きなバンド", t: "くるり" },
  { cap: "よく聴くポッドキャスト", t: "佐久間宣行のオールナイトニッポン0(ZERO)" },
  { cap: "好きなこと", t: "フットサル" },
  { cap: "イラストのツール", t: "CLIP STUDIO PAINT／Procreate" },
  { cap: "好きな小説", t: "ヒュウガ・ウイルス 五分後の世界II" },
  { cap: "好きなバンド", t: "L'Arc〜en〜Ciel（kenフリーク）" },
  { cap: "箱推し", t: "NewJeans／ILLIT" },
  { cap: "よく聴くポッドキャスト", t: "新内眞衣のまいどあり" },
  { cap: "好きな飲食店", t: "TOKYO PASTA WORKS（駒場東大前）" },
  { cap: "好きなミュージシャン", t: "カイリー・ミノーグ" },
  { cap: "移動", t: "電動アシスト自転車" },
  { cap: "気になる事務所", t: "森東" },
  { cap: "好きな音楽ジャンル", t: "ダンスミュージック" },
  { cap: "好きなサッカー選手", t: "宇佐美貴史選手" },
  { cap: "好きなドラマ", t: "プリズン・ブレイク シーズン1" },
  { cap: "よく見るYouTube", t: "NOBROCK TV" },
  { cap: "好きなドラマ（1位）", t: "王様のレストラン" },
  { cap: "よく行くミュージックバー", t: "ORB（池尻大橋）" },
  { cap: "スタイル", t: "虎穴に入らずんば虎子を得ず" },
  { cap: "好きな飲食店", t: "オンザポンド（池の上）" },
  { cap: "好きな大河ドラマ", t: "鎌倉殿の13人" },
  { cap: "好きなドラマ", t: "白い巨塔（唐沢寿明版）" },
  { cap: "好きな小説", t: "国境の南、太陽の西" },
  { cap: "好きなビートルズの曲", t: "Help!" },
  { cap: "よく聴くポッドキャスト", t: "ガスワン presents 田中みな実 あったかタイム" },
  { cap: "好きなアイドルグループ", t: "清竜人25" },
  { cap: "好きな芸人", t: "トータルテンボス" },
  { cap: "好きなドラマ", t: "グランメゾン東京" },
  { cap: "好きな「王様のレストラン」の回", t: "第6話「一晩だけの支配人」" },
  { cap: "好きな調味料", t: "酢" },
  { cap: "好きなミュージシャン", t: "宇多田ヒカル" },
  { cap: "カラオケ", t: "CHA-LA HEAD-CHA-LA" },
  { cap: "面白い本", t: "戦争広告代理店（高木徹）" },
  { cap: "将来の展望", t: "四国に移住して、東京との二拠点生活" },
  { cap: "原点", t: "藤子不二雄Ⓐ" },
  { cap: "使用DAW", t: "Ableton Live" },
  { cap: "サッカー日本代表といえば", t: "中田英寿・名波浩・山口素弘の中盤" },
  { cap: "好きなミュージシャン", t: "岡村靖幸" },
  { cap: "調べている", t: "地政学" },
  { cap: "好きなお酒", t: "赤ワイン" },
  { cap: "モノマネ（やや似）", t: "桑田佳祐" },
  { cap: "練習したい", t: "ゴルフ（スコアは130くらい／2026年12月時点）" },
  { cap: "影響を受けた", t: "小室哲哉" },
  { cap: "YouTube", t: "ワタクシゴト" },
  { cap: "好きな女優さん", t: "貫地谷しほり" },
  { cap: "好きな朝ドラ", t: "あまちゃん" },
  { cap: "好きなスポーツ", t: "サッカー" },
  { cap: "好きな交響曲", t: "ブラームス 交響曲第4番 ホ短調 Op.98" },
  { cap: "好きなお酒", t: "日本酒" },
  { cap: "サポーター", t: "ガンバ大阪" },
  { cap: "好きなミュージシャン", t: "カルヴィン・ハリス" },
  { cap: "好きなマンガ", t: "こちら葛飾区亀有公園前派出所" },
  { cap: "よく見るYouTube", t: "フットサルのトレーニング" },
  { cap: "好きなTM NETWORKの曲", t: "DIVE INTO YOUR BODY" },
  { cap: "好きな映像作家", t: "富野由悠季" },
  { cap: "いつも心が折れる", t: "英語の勉強・肉体改造" },
  { cap: "演奏できる楽器（上手くはない）", t: "ベース・ピアノ・ギター・ホルン・ドラムなど" },
  { cap: "育ち", t: "ジャンプ黄金世代" },
  { cap: "好きなドラマ", t: "24 -TWENTY FOUR-" },
  { cap: "箱推し", t: "KARA" },
  { cap: "麺類が好き", t: "そば・パスタ・ラーメン" },
  { cap: "好きな曲", t: "DEPARTURES（globe）" },
  { cap: "仕事BGMでよく聴く音楽", t: "バッハをピアノ・ギターで弾いたもの" },
  { cap: "バンド", t: "ベース担当" },
  { cap: "好きな飲食店", t: "肉野菜炒め ベジ郎" },
  { cap: "好きな大河ドラマ", t: "真田丸" },
  { cap: "好きではない音楽", t: "着地がはっきりした進行" },
  { cap: "気になる場所", t: "Y字路・坂道" },
  { cap: "愛用のマウス", t: "Logicool" },
  { cap: "好きなYMOの曲", t: "東風" },
  { cap: "好きな食べ物", t: "いくら・お寿司" },
  { cap: "所属バンド", t: "ラガマフィン" },
  { cap: "号泣した映画", t: "私の頭の中の消しゴム（ソン・イェジン）" },
  { cap: "よく聴くポッドキャスト", t: "あのと粗品の電電電話" },
  { cap: "好きな音楽家", t: "坂本龍一" },
  { cap: "好きな映画（1位）", t: "大脱走" },
  { cap: "いつか踊りたい", t: "雨のMelody" },
  { cap: "好きなミュージシャン", t: "中島美嘉" },
  { cap: "好きな作家", t: "村上龍" },
  { cap: "よく聴くポッドキャスト", t: "真誠presents 大久保佳代子・森本しんたろうのどうぞご自由に" },
  { cap: "よく見る", t: "三笘薫選手のダイジェスト" },
  { cap: "継続したい", t: "ジョギング／軽い筋トレ" },
  { cap: "好きな女優さん", t: "山口智子" },
  { cap: "よく見るYouTube", t: "B'z Live from AVACO STUDIO \"Calling\"" },
  { cap: "Bassのプレー", t: "ピック弾き" },
  { cap: "仕事BGMでよく聴く音楽", t: "LOVEBEAT（砂原良徳）" },
  { cap: "旅行したところ", t: "下北半島の仏ヶ浦" },
  { cap: "旅行したところ", t: "高千穂峡・真名井の滝" },
  { cap: "旅行したところ", t: "しまなみ海道をスクーターで走破" },
  { cap: "また行ってみたい場所", t: "勝沼ワイナリー" },
];

// 答えの長さに合わせて文字を縮める倍率（全角1・半角0.55で数え、8.5文字ぶんを超えたら縮める）
export const fitK = (t) => {
  const n = [...t].reduce((a, c) => a + (c.charCodeAt(0) < 0x2000 ? 0.55 : 1), 0);
  return n <= 8.5 ? 1 : Math.max(0.3, 8.5 / n);
};

const CAPSULE_COLORS = ["#ff5aa8", "#9fd8ff", "#6dffb0", "#ffd36d", "#b58cff"];
// 配列の並びをランダムにしたコピーを返す（Fisher–Yates）
const shuffled = (arr) => {
  const a = [...arr];
  for (let n = a.length - 1; n > 0; n--) {
    const j = Math.floor(Math.random() * (n + 1));
    [a[n], a[j]] = [a[j], a[n]];
  }
  return a;
};
const SHOW_MS = 3600; // compact：結果を出しておく時間

export default function Gacha({ compact = false }) {
  const [phase, setPhase] = useState("idle"); // idle → pull → drop → open
  const [prize, setPrize] = useState(null);
  const [color, setColor] = useState(CAPSULE_COLORS[0]);
  const [showBig, setShowBig] = useState(false);
  const [turn, setTurn] = useState(0);
  const [showAll, setShowAll] = useState(false); // 「まとめて見る」の窓
  const [pulled, setPulled] = useState(false); // 一度でもレバーを引いたら、吹き出しは出さない
  const [allList, setAllList] = useState(GACHA); // 「まとめて見る」の並び。開くたびにシャッフル
  const last = useRef(-1);
  const remaining = useRef([]);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pull = () => {
    if (phase === "pull" || phase === "drop") return;
    // 全種類が出るまで重複なし。一巡した境目でも直前の結果は続けない。
    if (remaining.current.length === 0) {
      const bag = GACHA.map((_, i) => i);
      for (let n = bag.length - 1; n > 0; n--) {
        const j = Math.floor(Math.random() * (n + 1));
        [bag[n], bag[j]] = [bag[j], bag[n]];
      }
      if (bag.length > 1 && bag[0] === last.current) {
        [bag[0], bag[1]] = [bag[1], bag[0]];
      }
      remaining.current = bag;
    }
    setPulled(true);
    const i = remaining.current.shift();
    last.current = i;
    setPrize(GACHA[i]);
    setColor(CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)]);
    setShowBig(false);
    setTurn((n) => n + 1);
    timers.current.forEach(clearTimeout);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const open = () => {
      setPhase("open");
      if (compact) {
        setShowBig(true);
        timers.current.push(setTimeout(() => setShowBig(false), SHOW_MS));
      }
    };
    if (reduced) {
      timers.current = [];
      open();
      return;
    }
    setPhase("pull");
    timers.current = [setTimeout(() => setPhase("drop"), 650), setTimeout(open, 1500)];
  };

  const machine = (
    <div className="gacha__machine">
      <div className="gacha__dome" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${6 + ((i * 29) % 76)}%`,
              top: `${34 + ((i * 47) % 50)}%`,
              background: CAPSULE_COLORS[i % CAPSULE_COLORS.length],
            }}
          />
        ))}
      </div>
      <div className="gacha__body">
        <span className="gacha__name">LIKES_DISPENSER</span>
        <button type="button" className="gacha__lever" onClick={pull} aria-label="好きなものガチャを引く">
          <span className="gacha__knob" aria-hidden="true" />
          <span className="gacha__pull">PULL</span>
        </button>
        <div className="gacha__tray" aria-hidden="true">
          <span className="gacha__capsule" style={{ "--c": color }}>
            <i />
            <i />
          </span>
        </div>
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className={`gacha gacha--compact is-${phase}`}>
        {/* 機械のどこを押しても引ける */}
        <div className="gacha__hit" onClick={pull} aria-hidden="true">
          {machine}
        </div>
        <span className="gacha__caption">好きなものガチャ</span>
        {typeof document !== "undefined" &&
          createPortal(
            <div
              className={`gachaBig${showBig ? " is-on" : ""}`}
              onClick={() => setShowBig(false)}
              aria-live="polite"
              role="status"
            >
              {prize && (
                <p className="gachaBig__prize" key={turn}>
                  {prize.cap && <small>{prize.cap}</small>}
                  <strong style={{ "--k": fitK(prize.t) }}>{prize.t}</strong>
                </p>
              )}
            </div>,
            document.body
          )}
      </div>
    );
  }

  // パーソナリティページ用：PC は答えが左・機械が右。下に「まとめて見る」と、全項目の窓（高さ固定で中をスクロール）
  return (
    <>
      <div className={`gacha is-${phase}`}>
        <div className="gacha__result" aria-live="polite">
          {prize && phase === "open" ? (
            <p className="gacha__prize" key={turn}>
              {prize.cap && <small>{prize.cap}</small>}
              <strong style={{ "--k": fitK(prize.t) }}>{prize.t}</strong>
            </p>
          ) : (
            phase === "idle" && !pulled ? (
            // 吹き出しで「回してみて」と誘う（一度引いたら出さない）
            <p className="gacha__hint gacha__bubble">レバーをクリック♫</p>
          ) : (
            <p className="gacha__hint">……</p>
          )
          )}
        </div>
        {machine}
        {/* 「まとめて見る」：ずっと表示。出てきた答えの下に置く */}
        <div className="gacha__all">
          <button
            type="button"
            className={`gachaAll__btn${showAll ? " is-on" : ""}`}
            aria-expanded={showAll}
            aria-controls="gachaAllList"
            onClick={() => {
              if (!showAll) setAllList(shuffled(GACHA)); // 開くたびに並びを変える
              setShowAll((v) => !v);
            }}
          >
            <span className="gachaAll__led" aria-hidden="true" />
            {showAll ? "閉じる" : "面倒なのでまとめて見る"}
            <span className="gachaAll__arrow" aria-hidden="true">
              {showAll ? "▲" : "▼"}
            </span>
          </button>
        </div>
      </div>
      <div className="gachaAll">
        <div id="gachaAllList" className={`gachaAll__win${showAll ? " is-open" : ""}`} hidden={!showAll}>
          <p className="gachaAll__head" aria-hidden="true">
            <span>LIKES_LIST</span>
            <i />
            <span>ALL {String(GACHA.length).padStart(2, "0")}</span>
          </p>
          <ul className="gachaAll__list">
            {allList.map((g, i) => (
              <li key={`${g.t}-${i}`}>
                <span className="gachaAll__no">{String(i + 1).padStart(2, "0")}</span>
                <span className="gachaAll__cap">{g.cap || "好きなこと"}</span>
                <span className="gachaAll__t">{g.t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

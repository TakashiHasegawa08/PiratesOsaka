// t-hase の Personality ページ：宇宙船の中
//   ・丸窓：外を星と惑星が流れていく。押すとシャッターが開け閉めできる
//   ・計器パネル：スイッチを押すとランプが点いて、画面にプロフィールの項目が打ち出される
//   ・所属／略歴／ワタクシゴト出演回／次の目的地
//   ※ 文章は仮で流しこんだもの。あとで精査する
import React, { useEffect, useState } from "react";
import Gacha from "../components/Gacha";
import PageTitle from "../components/PageTitle";
import FlapTitle from "../components/FlapTitle"; // 小見出し（発車案内板のようにめくれる）
import SpaceSky from "../components/SpaceSky";
import LabResearcher from "../components/LabResearcher";

// ▼ 計器パネルに出すプロフィール（key：スイッチの文字　label：画面の見出し　value：中身）
const CREW = [
  { key: "NAME", label: "名前", value: "長谷川 崇 ／ T.HASE" },
  { key: "BORN", label: "生年月日", value: "1975.08.12|（昭和50年）" }, // | はスマホだけ改行
  { key: "HOME", label: "出身地", value: "兵庫県尼崎市（尼崎駅から歩いて8分ほど）" },
  { key: "ROLE", label: "肩書き", value: "株式会社PO 代表（2008年にパイレーツ大阪として創業）" },
  { key: "WORK", label: "つくっているもの", value: "作曲・イラスト・Web とアプリ制作" },
  { key: "SKILL", label: "道具", value: "イラスト（アナログ／CLIP STUDIO）・グラフィック・Web・音楽（Ableton Live）・映像（Final Cut）" },
  { key: "ROOTS", label: "原点", value: "藤子不二雄Ⓐフリーク。ジャンプ黄金世代で、マンガの模写ばかりしていた子ども" },
  { key: "MUSIC", label: "音楽", value: "中学・高校は吹奏楽部、大学はオーケストラ部。小室哲哉さんに影響されて作詞・作曲・編曲を始めた" },
  { key: "BAND", label: "バンド", value: "ラガマフィン（ベース）／ バンドヤロウ" },
  { key: "SPORT", label: "スポーツ", value: "ときどきフットサル（FCイワシーズ）／ 生粋のガンバ大阪サポーター" },
  { key: "TYPE", label: "性格", value: "観るより、自分でやってみたいプレーヤー志向。人と違うことをしたがる目立ちたがり" },
  { key: "TV", label: "好きなもの", value: "日本のテレビドラマ。引退したら見倒したい" },
];

// ▼ 略歴　y：年（わからないものは空）
const LOG = [
  { y: "1975", t: "兵庫県尼崎市に生まれる", d: "小さい頃から絵を描くのが好き。マンガの模写や似顔絵ばかり描いていた。" },
  { y: "1988", t: "尼崎市立潮小学校 卒業", d: "ダウンタウンと同じ小中学校に通う。" },
  { y: "1991", t: "尼崎市立大成中学校 卒業", d: "吹奏楽部に入り、絵より音楽に傾く。最後のコンサートはコスプレで出演。" },
  { y: "1994", t: "明星高等学校（大阪） 卒業", d: "男子校で、吹奏楽部に明け暮れる毎日。" },
  { y: "1999", t: "青山学院大学 国際経済学科 卒業", d: "オーケストラ部。進む道を決めきれないまま卒業。" },
  { y: "2001", t: "大阪デザイナー専門学校（夜間部） 卒業", d: "昼は飲食店で働きながら通う。仕事の段取りはここで覚えた。" },
  { y: "", t: "大阪のデザイン会社に就職", d: "グラフィックデザイナーとして2年あまり。" },
  { y: "", t: "東京へ。デザインのはずが営業に", d: "会社の都合で、思いがけず営業の道へ。ひとりで新しい部署を任され、仕事を生み出す面白さと、社会人としての基本をここで学ぶ。" },
  { y: "", t: "広告制作会社から、大手広告代理店へ出向", d: "このとき出会った人たちとは、今も仕事でつながっている。" },
  { y: "2008", t: "株式会社パイレーツ大阪を設立", d: "広告のグラフィックとイラストの制作会社として、ひとりで始める。" },
  { y: "", t: "Geminids2 のプロデュースを始める", d: "ネットで募集をかけ、ガールズボーカルユニットを結成。ここから、いまの音楽制作につながっていく。" },
  { y: "", t: "Web とコーディングへ", d: "コロナで紙の仕事が減ったのを機に、Web サイトとアプリ制作に軸を移す。" },
  { y: "", t: "社名を株式会社PO に", d: "デザイナーが仲間に加わり、2人で再出発。" },
  { y: "2025", t: "50歳の生誕祭", d: "久しぶりにセッションイベントを開く。" },
  { y: "", t: "自社の Web アプリ「TaskTime」をつくる", d: "受託の仕事に加えて、自社開発のサービスを。" },
];

// ▼ ワタクシゴト Vol.09（YouTube の動画 ID）
const CHAPTERS = [
  { key: "PAST", label: "第1話　過去", id: "iyILF6UvYQw" },
  { key: "NOW", label: "第2話　いま", id: "U5UGkaCB3L0" },
  { key: "FUTURE", label: "第3話　未来", id: "hMN0-7Elacg" },
];

// ▼ 次の目的地
const NEXT = [
  { key: "FES", t: "音楽フェスを開く", d: "音楽で関わってきた人たちを集めて、いつか自分のフェスを。" },
  { key: "MOVIE", t: "映画を撮る", d: "60歳までに、みんなで1本。一生、酒のつまみにできるものを。題材はレストラン。" },
];

// ▼ 所属（バンド・チーム）。リンクは別タブで開く
const CLUBS = [
  {
    key: "BAND",
    role: "Bass",
    t: "ラガマフィン",
    d: "ベースで参加しているバンド。",
    logo: "/img/personality/ragamuffin.png",
    url: "https://ragamuffin-band.tokyo/",
  },
  {
    key: "FUTSAL",
    role: "Player",
    t: "FCイワシーズ",
    d: "ときどき参加しているフットサルチーム。",
    logo: "/img/personality/iwashiz.png",
    url: "https://iwashiz.com/",
  },
];

// 文中の | をスマホだけの改行に置きかえる（PC では改行しない）
const withSpBreak = (text) =>
  text.split("|").map((part, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br className="spBr" />}
      {part}
    </React.Fragment>
  ));

function YouTube({ id, title }) {
  return (
    <div className="ship__video">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

// ---- 丸窓 ----
function Porthole() {
  const [closed, setClosed] = useState(false);
  return (
    <button
      type="button"
      className={`porthole ${closed ? "is-closed" : ""}`}
      onClick={() => setClosed((v) => !v)}
      aria-pressed={closed}
      aria-label={closed ? "丸窓のシャッターを開ける" : "丸窓のシャッターを閉める"}
    >
      <span className="porthole__view">
        <SpaceSky fixed={false} />
        <img className="porthole__planet" src="/img/desert/planet.webp" alt="" />
      </span>
      <span className="porthole__shutter" aria-hidden="true">
        <i />
        <i />
      </span>
      <span className="porthole__rim" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <b key={i} style={{ transform: `rotate(${i * 30}deg)` }} />
        ))}
      </span>
      <span className="porthole__label">VIEWPORT // {closed ? "CLOSED" : "OPEN"}</span>
    </button>
  );
}

// ---- 計器パネル ----
function Console() {
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState(0);
  const item = CREW[active];

  // 選んだ項目を1文字ずつ打ち出す
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(item.value.length);
      return undefined;
    }
    setTyped(0);
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setTyped(n);
      if (n >= item.value.length) clearInterval(id);
    }, 38);
    return () => clearInterval(id);
  }, [active, item.value.length]);

  return (
    <div className="console">
      <div className="console__screen" aria-live="polite">
        <p className="console__head">
          <span>CREW_DATA</span>
          <i />
          <span>
            {String(active + 1).padStart(2, "0")} / {String(CREW.length).padStart(2, "0")}
          </span>
        </p>
        <p className="console__label">
          {item.key} <em>{item.label}</em>
        </p>
        <p className="console__value">
          {withSpBreak(item.value.slice(0, typed))}
          {typed < item.value.length && <b aria-hidden="true" />}
        </p>
      </div>
      <div className="console__switches" role="tablist" aria-label="プロフィールの項目">
        {CREW.map((c, i) => (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`switch ${i === active ? "is-on" : ""}`}
            onClick={() => setActive(i)}
          >
            <span className="switch__led" aria-hidden="true" />
            <span className="switch__key">{c.key}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---- ワタクシゴト：3話をタブで切りかえ ----
function Chapters() {
  const [n, setN] = useState(0);
  const c = CHAPTERS[n];
  return (
    <div className="chapters">
      <div className="chapters__tabs" role="tablist" aria-label="ワタクシゴト Vol.09">
        {CHAPTERS.map((ch, i) => (
          <button
            key={ch.key}
            type="button"
            role="tab"
            aria-selected={i === n}
            className={`switch ${i === n ? "is-on" : ""}`}
            onClick={() => setN(i)}
          >
            <span className="switch__led" aria-hidden="true" />
            <span className="switch__key">{ch.key}</span>
            <span className="chapters__ja">{ch.label}</span>
          </button>
        ))}
      </div>
      <YouTube key={c.id} id={c.id} title={`ワタクシゴト Vol.09 ${c.label}`} />
    </div>
  );
}

export default function Personality() {
  useEffect(() => {
    document.title = "Personality | T.HASE";
  }, []);

  return (
    <section id="profile" className="ship" aria-label="パーソナリティ">
      <LabResearcher personality />
      {/* 背景：宇宙船の中（メカっぽい壁・ランプ・走査線） */}
      <div className="ship__bg" aria-hidden="true" style={{ backgroundImage: "url(/img/colony/wall.jpg)" }}>
        <i className="ship__lamp is-a" />
        <i className="ship__lamp is-b" />
        <i className="ship__lamp is-c" />
      </div>

      <div className="ship__inner">
        {/* リード文は仮。あとで差し替え */}
        <PageTitle no="03" en="Personality" ja="パーソナリティ" lead="好きなもの、つくっているもの、人となり。T.HASE のことを少しだけ。" />

        <div className="ship__deck">
          <Porthole />
          <Console />
        </div>

        {/* LIKES：KV（丸窓＋計器パネル）と同じエリアの続きとして、ガチャを中央に置く */}
        <section className="ship__likes" aria-labelledby="likes-title">
          <p className="ship__likesLabel" id="likes-title">
            <span>LIKES</span> 好きなものガチャ
          </p>
          <Gacha />
        </section>

        <FlapTitle en="CLUB" ja="所属しているバンド・チーム" />
        <ul className="clubs">
          {CLUBS.map((c) => (
            <li key={c.key}>
              <a href={c.url} target="_blank" rel="noopener noreferrer">
                <span className="clubs__logo">
                  <img src={c.logo} alt={`${c.t} のロゴ`} loading="lazy" />
                </span>
                <span className="clubs__body">
                  <span className="clubs__key">
                    {c.key} <em>// {c.role}</em>
                  </span>
                  <span className="clubs__t">{c.t}</span>
                  <span className="clubs__d">{c.d}</span>
                  <span className="clubs__go">
                    Webサイトを見る <b aria-hidden="true">↗</b>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <FlapTitle en="HISTORY" ja="略歴" />
        <ol className="shipLog">
          {LOG.map((l, i) => (
            <li key={i} className={l.y ? "has-year" : ""}>
              <span className="shipLog__y">{l.y || "—"}</span>
              <div>
                <p className="shipLog__t">{l.t}</p>
                <p className="shipLog__d">{l.d}</p>
              </div>
            </li>
          ))}
        </ol>

        <FlapTitle en="INTERVIEW" ja="ワタクシゴト Vol.09「創り人」" stack />
        <Chapters />

        <FlapTitle en="NEXT" ja="次の目的地" />
        <ul className="nextDest">
          {NEXT.map((x) => (
            <li key={x.key}>
              <span className="nextDest__key">{x.key}</span>
              <p className="nextDest__t">{x.t}</p>
              <p className="nextDest__d">{x.d}</p>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}

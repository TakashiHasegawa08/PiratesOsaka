// t-hase の Personality ページ：宇宙船の中
//   ・丸窓：外を星と惑星が流れていく。押すとシャッターが開け閉めできる
//   ・計器パネル：スイッチを押すとランプが点いて、画面にプロフィールの項目が打ち出される
//   ・所属／略歴／ワタクシゴト出演回／未来の目的地
//   ※ 文章は仮で流しこんだもの。あとで精査する
import React, { useEffect, useRef, useState } from "react";
import ArrowOut from "../components/ArrowOut";
import Gacha from "../components/Gacha";
import PageTitle from "../components/PageTitle";
import FlapTitle from "../components/FlapTitle"; // 小見出し（発車案内板のようにめくれる）
import SpaceSky from "../components/SpaceSky";
import LabResearcher from "../components/LabResearcher";

// ▼ 計器パネルに出すプロフィール（key：スイッチの文字　label：画面の見出し　value：中身）
const CREW = [
  { key: "NAME", label: "名前", value: "長谷川 崇 ／ T.HASE\n株式会社PO 代表\n（2008年にパイレーツ大阪として創業）" },
  { key: "ORIGIN", label: "生まれ", value: "1975.08.12（昭和50年）\n兵庫県尼崎市\n東京ではあまり関西弁が出ない" },
  { key: "SKILL", label: "道具", value: "Webサイト制作・アプリ開発・\n音楽制作・イラスト・\n映像編集・イベント企画" },
  { key: "TYPE", label: "性格", value: "モノ創りが好き。\nプレーヤー志向。\n人と違うことがしたくなる性分。" },
];

// ▼ 略歴　y：年（わからないものは空）
const LOG = [
  { y: "1975", t: "兵庫県尼崎市に生まれる", d: "マンガの模写をよくやっていた。" },
  { y: "1988", t: "尼崎市立潮小学校 卒業", d: "ダウンタウンと同じ小中学校に通う。" },
  { y: "1991", t: "尼崎市立大成中学校 卒業", d: "吹奏楽部に入る。最後のコンサートはルパン三世のコスプレで出演。" },
  { y: "1994", t: "明星高等学校（大阪） 卒業", d: "男子校で、音楽部に明け暮れる毎日。" },
  { y: "1999", t: "青山学院大学 国際経済学科 卒業", d: "管弦楽部でホルンを吹く。卒業旅行でインドに行く。" },
  { y: "2001", t: "大阪デザイナー専門学校 イラストレーション学科（夜間部） 卒業", d: "昼は飲食店で働きながら通う。厨房で仕事の基礎をイチから鍛えられる。" },
  { y: "", t: "大阪のデザイン会社に就職", d: "グラフィックデザイナーとして2年あまりを過ごす。" },
  { y: "", t: "再び東京へ。デザイナーのはずが営業に", d: "会社の都合で、思いがけず営業の道へ。" },
  { y: "", t: "広告制作会社から、広告代理店へ出向", d: "このとき出会った方々とは、今もつながっている。" },
  { y: "2008", t: "株式会社パイレーツ大阪を設立", d: "広告のグラフィックとイラストの制作会社として、ひとりで始める。" },
  { y: "", t: "Geminids2 のプロデュースを始める", d: "ガールズボーカルユニットを結成。" },
  { y: "", t: "Web とコーディングへ", d: "コロナ禍でチラシ制作の仕事が減ったのを機に、Webサイト制作の業務に軸足を移す。" },
  { y: "", t: "社名を株式会社PO に", d: "デザイナーが仲間に加わる。" },
  { y: "2025", t: "「ワタクシゴト」始動", d: "仕事についてインタビューする企画を、ヒライケンとスタート。" },
  { y: "", t: "50歳の生誕祭", d: "久しぶりにセッションイベントを開く。" },
  { y: "", t: "自社の Web アプリ「TaskTime」をつくる", d: "受託の仕事に加えて、自社開発のサービスを。" },
];

// ▼ ワタクシゴト Vol.09（YouTube の動画 ID）
const CHAPTERS = [
  { key: "PAST", label: "第1話　過去", id: "iyILF6UvYQw" },
  { key: "NOW", label: "第2話　いま", id: "U5UGkaCB3L0" },
  { key: "FUTURE", label: "第3話　未来", id: "hMN0-7Elacg" },
  { key: "EXTRA", label: "ウラトーク", id: "rrfgblmeTIo" },
];

// ▼ 未来の目的地
const NEXT = [
  { key: "FES", t: "音楽フェスを開く", d: "音楽で関わってきた人たちを集めて、野外フェスを開催する。" },
  { key: "MOVIE", t: "映画を撮る", d: "60歳までには撮りたい。題材はレストラン。" },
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
    d: "所属してるフットサルチーム。",
    logo: "/img/personality/iwashiz.png",
    url: "https://iwashiz.com/",
  },
];

// 文中の | はスマホだけの改行、\n は PC・スマホ共通の改行
// 「T.HASE」には読みがなを付ける（打ち出しの途中で文字がそろうまでは、ふつうの文字のまま）
const withRuby = (text) =>
  text.split("T.HASE").map((seg, i) => (
    <React.Fragment key={i}>
      {i > 0 && (
        <ruby>
          T.HASE<rt>ティーハセ</rt>
        </ruby>
      )}
      {seg}
    </React.Fragment>
  ));

const withSpBreak = (text) =>
  text.split("\n").map((line, j) => (
    <React.Fragment key={j}>
      {j > 0 && <br />}
      {line.split("|").map((part, i) => (
        <React.Fragment key={i}>
          {i > 0 && <br className="spBr" />}
          {withRuby(part)}
        </React.Fragment>
      ))}
    </React.Fragment>
  ));

// ---- 略歴：1行ずつ順番に出す ----
//   画面に入った行から、上から順に 0.16 秒おきに出す（同時にいくつも入っても順番を守る）
//   年号は、数字がパラパラと回ってから止まる
const revealQueue = [];
let revealTimer = 0;
const revealNext = () => {
  // 上の行（番号の小さい行）から出す
  revealQueue.sort((a, b) => a.i - b.i);
  const item = revealQueue.shift();
  if (!item) {
    revealTimer = 0;
    return;
  }
  item.fn();
  revealTimer = setTimeout(revealNext, 160);
};
const enqueueReveal = (i, fn) => {
  revealQueue.push({ i, fn });
  // 同じ瞬間に入った行がそろってから並べ替えられるよう、最初の1つは少しだけ待つ
  if (!revealTimer) revealTimer = setTimeout(revealNext, 30);
};

function LogItem({ l, index }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const [year, setYear] = useState(l.y || "—");

  useEffect(() => {
    const el = ref.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduced || !("IntersectionObserver" in window)) {
      setOn(true);
      return undefined;
    }
    let timer = 0;
    let alive = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        enqueueReveal(index, () => {
          if (!alive) return;
          setOn(true);
          if (!l.y) return;
          // 年号：数字がパラパラ回ってから、正しい年で止まる
          let n = 0;
          timer = setInterval(() => {
            n += 1;
            if (n >= 9) {
              clearInterval(timer);
              setYear(l.y);
              return;
            }
            setYear(
              l.y
                .split("")
                .map((c, i) => (i < Math.floor(n / 3) + 1 ? c : String(Math.floor(Math.random() * 10))))
                .join(""),
            );
          }, 45);
        });
      },
      { threshold: 0.3, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
      clearInterval(timer);
    };
  }, [l.y, index]);

  return (
    <li ref={ref} className={`${l.y ? "has-year" : ""}${on ? " is-in" : ""}`}>
      <span className="shipLog__y" aria-label={l.y || undefined}>
        {year}
      </span>
      <div>
        <p className="shipLog__t">{l.t}</p>
        <p className="shipLog__d">{l.d}</p>
      </div>
    </li>
  );
}

// YouTube：最初はサムネイル（枠いっぱいにトリミング）と再生ボタンだけを出し、押したら動画に切りかえる
//   スマホでは枠を 4:3 にしてサムネイルを大きく見せ、再生中は 16:9 に戻す（動画そのものは切らない）
function YouTube({ id, title }) {
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  return (
    <div className="ship__video">
      <a
        className="ship__videoPoster"
        href={`https://www.youtube.com/watch?v=${id}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${title} をYouTubeで見る（新しいウィンドウ）`}
      >
        <img
          src={thumb}
          alt=""
          loading="lazy"
          onError={() => setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}
        />
        <span className="ship__videoPlay" aria-hidden="true" />
      </a>
    </div>
  );
}

// ---- 丸窓 ----
//   photo を渡すと、窓の中に写真（イラスト）を入れる。渡さないと宇宙の景色
//   small：小さい丸窓（略歴の横に置く）
function Porthole({ photo = "", small = false, label = "" }) {
  return (
    <div className={`porthole${small ? " porthole--small" : ""}${photo ? " porthole--photo" : ""}`}>
      <span className="porthole__view">
        {photo ? (
          <img className="porthole__photo" src={photo} alt="T.HASE" />
        ) : (
          <>
            <SpaceSky fixed={false} />
            <img className="porthole__planet" src="/img/desert/planet.webp" alt="" />
          </>
        )}
      </span>
      <span className="porthole__rim" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <b key={i} style={{ transform: `rotate(${i * 30}deg)` }} />
        ))}
      </span>
      {label && <span className="porthole__label">{label}</span>}
    </div>
  );
}

// 丸窓に入れる写真（宣材写真ができたら差し替える。今は仮のイラスト）
const PORTRAIT = "/img/personality/portrait.jpg?v=4";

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

// ---- ワタクシゴト：3話＋ウラトークをタブで切りかえ ----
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
        <PageTitle no="03" en="Personality" ja="パーソナリティ" lead="好きなもの、人となり。" />

        <div className="ship__deck">
          <Porthole photo={PORTRAIT} label="CREW // T.HASE" />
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
                    Webサイトを見る <b aria-hidden="true"><ArrowOut /></b>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <FlapTitle en="HISTORY" ja="略歴" />
        {/* 略歴の横（スマホは下）に、宇宙が見える小さな丸窓 */}
        <div className="history">
          <ol className="shipLog">
            {LOG.map((l, i) => (
              <LogItem key={i} l={l} index={i} />
            ))}
          </ol>
          <div className="history__window">
            <Porthole small />
          </div>
        </div>

        <FlapTitle en="INTERVIEW" ja="ワタクシゴト Vol.09「創り人」" stack />
        <Chapters />

        <FlapTitle en="NEXT" ja="未来の目的地" />
        <ul className="nextDest">
          {NEXT.map((x) => (
            <li key={x.key}>
              <span className="nextDest__key">{x.key}</span>
              <p className="nextDest__t">{x.t}</p>
              <p className="nextDest__d">{x.d}</p>
            </li>
          ))}
        </ul>

        {/* 制作のご相談は会社（株式会社PO）へ（WEBサイト・アプリのページと同じもの） */}
        <aside className="labCall ship__call">
          <i className="pod__corner" aria-hidden="true" />
          <i className="pod__corner" aria-hidden="true" />
          <i className="pod__corner" aria-hidden="true" />
          <i className="pod__corner" aria-hidden="true" />
          <p className="labCall__code" aria-hidden="true">
            TRANSMISSION // REQUEST
          </p>
          <p className="labCall__title">お仕事などのご相談は、株式会社PO へ。</p>
          <div className="labCall__btns">
            <a href="https://p-o.ltd/#contact" target="_blank" rel="noopener noreferrer" className="labBtn is-primary">
              お問い合わせ <span aria-hidden="true"><ArrowOut /></span>
            </a>
            <a href="https://p-o.ltd/" target="_blank" rel="noopener noreferrer" className="labBtn">
              株式会社PO のサイト <span aria-hidden="true"><ArrowOut /></span>
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}

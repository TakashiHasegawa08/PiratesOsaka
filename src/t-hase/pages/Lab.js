// t-hase の WEBサイト・アプリ ページ：未来の研究所（ラボ）
//   ・背景：Nano Banana で作ったラボの絵（PC：/img/lab/lab_bg.jpg　スマホ：lab_bg_sp.jpg）＋ 奥へ流れるグリッドの床・走査線
//     ※ 絵がまだ無いときは、グリッドとグラデーションだけで表示される
//   ・中身は会社サイト（p-o.ltd）と同じデータ（src/data/poItems.js）を読みこむ
//       WEB … ADVERTISE のうち種目に「Webサイト」を含むもの
//       APP … APP のすべて
//     → 会社サイトの実績を更新すれば、こちらにも自動で反映される
//   ・カードは「研究所の標本カプセル」。画面に入ると1枚ずつ起動していく
import React, { useEffect, useRef, useState } from "react";
import ArrowOut from "../components/ArrowOut";
import PageTitle from "../components/PageTitle";
import LabResearcher from "../components/LabResearcher"; // 右下の研究員 T.HASE
import { asset } from "../lib/asset";
import { SECTIONS } from "../../data/poItems";

const bySection = (id) => SECTIONS.find((s) => s.id === id)?.items || [];

// ▼ WEB の並び順（このページだけ。会社サイトの並びは変えない）
//   T.HASE BASE はこのサイト自身なので最後に。ここに無い実績は、T.HASE BASE の手前に並ぶ
const WEB_ORDER = ["Guitap ブランディングサイト", "ワタクシゴト", "World Music Charts", "ORB"];
const WEB_LAST = ["T.HASE BASE"];
const webRank = (title) => {
  if (WEB_LAST.includes(title)) return 1000 + WEB_LAST.indexOf(title);
  const i = WEB_ORDER.indexOf(title);
  return i < 0 ? 500 : i;
};

// ▼ ラボの区画（見出しとコピー）
const SECTORS = [
  {
    id: "web",
    code: "A",
    en: "WEB",
    ja: "WEBサイト",
    copy: "Webサイトの企画から、デザイン・開発まで。",
    items: bySection("advertise")
      .filter((it) => it.type.includes("Webサイト"))
      .map((it, i) => ({ it, i }))
      .sort((a, b) => webRank(a.it.title) - webRank(b.it.title) || a.i - b.i)
      .map(({ it }) => it),
  },
  {
    id: "app",
    code: "B",
    en: "APP",
    ja: "アプリ",
    copy: "日々の「こうしたい」を、アプリに。",
    items: bySection("app"),
  },
];

const pad2 = (n) => String(n).padStart(2, "0");

// 画面に入ったら is-in を付ける（1回だけ）
function useReveal() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!("IntersectionObserver" in window)) {
      setOn(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on];
}

// ラボの時計（上部の計器に出す）
function LabClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <time dateTime={now.toISOString()}>
      {pad2(now.getHours())}:{pad2(now.getMinutes())}:{pad2(now.getSeconds())}
    </time>
  );
}

// 上部の計器（研究所の名前・時刻・標本の数）
function LabStatus() {
  return (
    <div className="labStatus" aria-hidden="true">
      <p className="labStatus__cell">
        <span>FACILITY</span>
        <b>T.HASE BASE</b>
      </p>
      <p className="labStatus__cell">
        <span>LAB TIME</span>
        <b>
          <LabClock />
        </b>
      </p>
      {SECTORS.map((s) => (
        <p key={s.id} className="labStatus__cell">
          <span>SECTOR_{s.code}</span>
          <b>
            {s.en} <em>{pad2(s.items.length)}</em>
          </b>
        </p>
      ))}
      <p className="labStatus__cell is-live">
        <span>STATUS</span>
        <b>
          <i /> ALL SYSTEMS NOMINAL
        </b>
      </p>
    </div>
  );
}

// 標本の絵：画像 or アイコン（色の面にのせる）
function Specimen({ item }) {
  if (item.image) {
    return (
      <span className="pod__img">
        <img src={asset(item.image)} alt="" loading="lazy" />
      </span>
    );
  }
  if (item.icon) {
    return (
      <span className="pod__iconStage" style={{ "--tint": item.tint || "#111" }}>
        <span className="pod__ring" aria-hidden="true" />
        <span className="pod__ring is-2" aria-hidden="true" />
        <img className="pod__icon" src={asset(item.icon)} alt="" loading="lazy" />
      </span>
    );
  }
  return <span className="pod__empty" aria-hidden="true">NO SIGNAL</span>;
}

function Pod({ item, code, index }) {
  const [ref, on] = useReveal();
  const id = `${code}-${pad2(index + 1)}`;
  return (
    <li ref={ref} className={`pod ${on ? "is-in" : ""}`} style={{ "--d": `${(index % 3) * 0.12}s` }}>
      <article className="pod__frame">
        <i className="pod__corner" aria-hidden="true" />
        <i className="pod__corner" aria-hidden="true" />
        <i className="pod__corner" aria-hidden="true" />
        <i className="pod__corner" aria-hidden="true" />
        <p className="pod__meta" aria-hidden="true">
          <span>SPEC.{id}</span>
          <span className="pod__online">
            <i /> ONLINE
          </span>
        </p>
        {/* サムネイル：リンクがあれば、押すと1つ目のリンク先を別タブで開く */}
        {item.links?.[0]?.url ? (
          <a
            className="pod__visual is-link"
            href={item.links[0].url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${item.title}（${item.links[0].label}）`}
          >
            <Specimen item={item} />
            <span className="pod__scan" aria-hidden="true" />
            <span className="pod__grid" aria-hidden="true" />
          </a>
        ) : (
          <div className="pod__visual">
            <Specimen item={item} />
            <span className="pod__scan" aria-hidden="true" />
            <span className="pod__grid" aria-hidden="true" />
          </div>
        )}
        <div className="pod__body">
          <p className="pod__type">{item.type}</p>
          <h3 className="pod__title" data-text={item.title}>
            {item.title}
          </h3>
          {item.text && <p className="pod__text">{item.text}</p>}
          {item.links?.length > 0 && (
            <ul className="pod__links">
              {item.links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer">
                    <span className="pod__linkMark" aria-hidden="true">▸</span>
                    {l.label}
                    <span className="pod__linkArrow" aria-hidden="true"><ArrowOut /></span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
    </li>
  );
}

function Sector({ s }) {
  const [ref, on] = useReveal();
  return (
    <section className="sector" id={s.id} aria-labelledby={`sector-${s.id}`}>
      <header ref={ref} className={`sector__head ${on ? "is-in" : ""}`}>
        <p className="sector__code" aria-hidden="true">
          SECTOR_{s.code}
          <i />
          {pad2(s.items.length)} SPECIMENS
        </p>
        <h2 className="sector__en" id={`sector-${s.id}`} data-text={s.en}>
          {s.en}
          <span className="sector__ja">{s.ja}</span>
        </h2>
        <p className="sector__copy">{s.copy}</p>
      </header>
      <ul className="sector__pods">
        {s.items.map((it, i) => (
          <Pod key={`${it.title}-${i}`} item={it} code={s.code} index={i} />
        ))}
      </ul>
    </section>
  );
}

export default function Lab() {
  return (
    <div className="lab">
      {/* 背景：ラボの絵 ＋ 奥へ流れるグリッドの床 ＋ 走査線 */}
      <div className="lab__bg" aria-hidden="true">
        {/* PC は横長、スマホ（768px 以下）は縦長の絵に切りかえる */}
        <div
          className="lab__photo"
          style={{ "--bg-pc": "url(/img/lab/lab_bg.jpg)", "--bg-sp": "url(/img/lab/lab_bg_sp.jpg)" }}
        />
        <div className="lab__floor" />
        <div className="lab__sweep" />
      </div>
      <LabResearcher />

      <div className="lab__inner">
        <PageTitle
          no="04"
          en="Web & App"
          ja="WEBサイト・アプリ"
          lead="企画・デザイン・開発までまとめて担当。研究所で生まれた、Webサイトとアプリの標本たち。"
        />
        <LabStatus />

        {SECTORS.map((s) => (
          <Sector key={s.id} s={s} />
        ))}

        {/* 制作のご相談は会社（株式会社PO）へ */}
        <aside className="labCall">
          <i className="pod__corner" aria-hidden="true" />
          <i className="pod__corner" aria-hidden="true" />
          <i className="pod__corner" aria-hidden="true" />
          <i className="pod__corner" aria-hidden="true" />
          <p className="labCall__code" aria-hidden="true">
            TRANSMISSION // REQUEST
          </p>
          <p className="labCall__title">Webサイト・アプリの制作のご相談は、株式会社PO へ。</p>
          <p className="labCall__text">掲載していない実績もあります。企画の段階からお気軽にどうぞ。</p>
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
    </div>
  );
}

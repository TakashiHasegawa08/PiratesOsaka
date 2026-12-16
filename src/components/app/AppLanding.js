// /app：アプリのプライバシーポリシーへのリンクまとめ（トップページと同じデザイン）
//   グロナビには載せない。トップの APP と同じカードで並べ、カードを押すとプライバシーポリシーへ
//   ▼ アプリを足すときは APPS に1行追加（privacy：プライバシーポリシーのページ　store：App Store のURL（なければ空）
//     tint：アイコンの後ろの面の色）
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import PoSubPage from "../po/PoSubPage";

const APPS = [
  { name: "BuyCycle", icon: "/img/app/BC_thumb.png", privacy: "/app/buycycle", store: "https://apps.apple.com/jp/app/buycycle/id6758200587", tint: "#dfe7dc" },
  { name: "Guitap", icon: "/img/app/Gitap_icon.png", privacy: "/app/guitap", store: "https://apps.apple.com/jp/app/guitap-pocket-guitar/id6773235836", tint: "#231815" },
  { name: "EnglishTraining", icon: "/img/app/EnglishMEMO_icon.png", privacy: "/app/englishtraining", store: "https://apps.apple.com/jp/app/english-train-ing-%E8%8B%B1%E8%AA%9E%E5%AD%A6%E7%BF%92/id6819982126" },
  { name: "DrinkCTRL", icon: "/img/app/DrinkCTRL_icon.png", privacy: "/app/drinkctrl", tint: "#e7e1d6" },
  { name: "MiniStick", icon: "/img/app/MiniStick_icon.png", privacy: "/app/ministick", tint: "#efe3c8" },
  { name: "Noir Calendar", icon: "/img/app/NoirCalendar_icon.png", privacy: "/app/noircalendar", tint: "#2b2523" },
  { name: "Noir Player", icon: "/img/app/NoirPlayer_icon.png", privacy: "/app/noirplayer", tint: "#2b2523" },
  { name: "Noir Clock", icon: "/img/app/noir_clock_icon_square_512.png", privacy: "/app/noirclock", tint: "#2b2523" },
  { name: "CineTone Camera", icon: "/img/app/Cine_AppIcon.png", privacy: "/app/cinetone", tint: "#1e1c1b" },
  { name: "EventRegister", icon: "/img/app/EventRegister_icon.png", privacy: "/app/eventregister" },
  { name: "PocketSketch", icon: "/img/app/PocketSketch_icon.png", privacy: "/app/PocketSketch" },
  { name: "SoundSketch", icon: "/img/app/SoundSketch_icon.png", privacy: "/app/SoundSketch" },
];

export default function AppLanding() {
  useEffect(() => {
    document.title = "Apps | 株式会社PO";
  }, []);

  return (
    <PoSubPage en="APPS" cat="アプリ" copy="株式会社POが開発・運営しているアプリと、そのプライバシーポリシーです。">
      <ul className="cards appCards">
        {APPS.map((a, i) => (
          <li key={a.name} className="card" style={{ "--i": i }}>
            <Link to={a.privacy} className="card__btn">
              <span className="card__visual">
                <span className="visual__iconWrap" style={{ background: a.tint || "#ebe4d8" }}>
                  <img className="visual__icon" src={a.icon} alt="" loading="lazy" />
                </span>
              </span>
              <span className="card__title">{a.name}</span>
              <span className="appCards__policy">
                プライバシーポリシー <span aria-hidden="true">→</span>
              </span>
            </Link>
            {a.store && (
              <a className="appCards__store" href={a.store} target="_blank" rel="noopener noreferrer">
                App Store <span aria-hidden="true">↗</span>
              </a>
            )}
          </li>
        ))}
      </ul>

      <p className="appCards__note">
        開発・運営：株式会社PO　／　アプリに関するお問い合わせは
        <a href="/#contact">お問い合わせフォーム</a>から
      </p>
    </PoSubPage>
  );
}

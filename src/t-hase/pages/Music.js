import React from "react";
import StretchType from "../components/StretchType";
import SongButton from "../components/SongButton";
import { songs } from "../data/songs";
import { asset } from "../lib/asset";
import usePageTitle from "../lib/usePageTitle";

// ストアアイコンのファイル名から表示名を作る
const STORE_NAMES = {
  apple_music: "Apple Music",
  spotify: "Spotify",
  youtube_music_key: "YouTube Music",
  amazon_music_unlimited: "Amazon Music",
  line: "LINE MUSIC",
  all: "その他の配信先",
};
const storeName = (icon) => {
  const key = (icon.split("/").pop() || "").replace(/\.\w+$/, "");
  return STORE_NAMES[key] || "配信先";
};

export default function Music() {
  usePageTitle("Music");
  return (
    <div className="page page--music">
      <header className="pageHead">
        <StretchType text="Music" />
        <div className="pageHead__credit">
          <p>All songs written, composed and programmed by</p>
          <img src={asset("/img/music_img/THASE_rogo_whi.svg")} alt="T.HASE" />
        </div>
      </header>

      <ul className="songGrid">
        {songs.map((song) => (
          <li key={song.sound}>
            <SongButton song={song} />
            <p className="songGrid__title">{song.title}</p>
            <ul className="songGrid__stores" aria-label={`${song.title} の配信先`}>
              {song.stores.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    <img src={asset(s.icon)} alt={storeName(s.icon)} loading="lazy" />
                  </a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ジャケット画像＋再生ボタン。押すと画面下のプレイヤーで試聴できる
import React from "react";
import { asset } from "../lib/asset";
import { usePlayer, PlayIcon, PauseIcon } from "./Player";

export default function SongButton({ song, sizes }) {
  const { current, playing, play } = usePlayer();
  const isCurrent = current && current.sound === song.sound;
  const isPlaying = isCurrent && playing;

  return (
    <button
      type="button"
      className={`songBtn ${isCurrent ? "is-current" : ""}`}
      onClick={() => play(song)}
      aria-label={`${song.title} を${isPlaying ? "一時停止" : "試聴"}`}
      aria-pressed={isPlaying}
    >
      <img src={asset(song.image)} alt="" loading="lazy" sizes={sizes} />
      <span className="songBtn__icon">{isPlaying ? <PauseIcon /> : <PlayIcon />}</span>
    </button>
  );
}

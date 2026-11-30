// T.HASE ロゴ（public/img/music_img/THASE_rogo_whi.svg と同じ形）。ドットだけピンク
import React from "react";

export default function Logo({ className = "" }) {
  return (
    <svg className={`logo ${className}`} viewBox="0 0 421.4 135.5" role="img" aria-label="T.HASE">
      <path
        fill="currentColor"
        d="M378.9,120.9V73.4h33.7v-13h-33.7V13.7h42.5v-0.4V0H0v13.7h30.1v120.5h15.3V13.7h71.3v120.5h15.3V74.4h37.7v59.9h15.3V13.7h42.5l-27.5,120.5H215l12.4-59.9H250l12.4,59.9h15.1L250.7,13.7h45c-3.7,5.7-5.8,12.6-5.8,20.3c0,17.3,14.5,29.9,25.3,37.3c10.6,8,17.7,15.5,17.7,27.9c0,13.6-8.4,22.7-22.5,22.7c-6.6,0-14.7-2.4-19.1-5.4l-3.4,13.2c3.8,2.8,13.3,5.8,22.5,5.8c21.5,0,37.7-14.5,37.7-37.7c0-14.9-7.2-27.3-23.3-38.7C312,50,305.1,44.8,305.1,31.5c0-7.8,5.8-17.5,12.5-17.7h45.9v120.5h53.6v-13.3H378.9z M169.7,60.4h-37.7V13.7h37.7V60.4z"
      />
      <circle className="logo__dot" cx="88.6" cy="122.6" r="11.6" />
    </svg>
  );
}

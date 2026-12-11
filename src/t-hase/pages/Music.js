import React, { useEffect, useRef } from "react";
// 旧サイト（src/components/Music.js）の動きをそのまま使い、見た目だけ t-hase 用にしたもの
import { Helmet } from "react-helmet";
import PageTitle from "../components/PageTitle";
import DesertSky from "../components/DesertSky";
import MusicBassist from "../components/MusicBassist"; // 左下でベースを弾く T.HASE
import TileImage from "../components/TileImage";
import { asset, isCrossOriginAssets } from "../lib/asset";
import { songs } from "../data/songs";

function Music() {
  const openModalRef = useRef(null); // useRefを用意して、openModalを格納する

  useEffect(() => {
    const modal = document.getElementById("musicModal");
    const closeModal = document.getElementById("closeModal");
    const modalAudio = document.getElementById("modalAudio");
    const canvas = document.getElementById("audioVisualizer");
    const ctx = canvas.getContext("2d");

    document.title = "Music | T.HASE";

    let audioContext;
    let sourceNode;
    let analyser;
    let dataArray;

    const openModal = (sound, title, startTime = 0) => {
      // modalAudio.src = sound;
      // modalAudio.currentTime = startTime;
      // modalAudio.play();
      modalAudio.src = asset(sound);

      modalAudio.addEventListener(
        "loadedmetadata",
        async () => {
          try {
            await modalAudio.play();
            modalAudio.currentTime = startTime;
          } catch (error) {
            console.error("再生エラー:", error);
          }
        },
        { once: true },
      );

      modal.classList.remove("hidden");

      const modalTitle = document.getElementById("modalTitle");
      modalTitle.textContent = title;

      if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        sourceNode = audioContext.createMediaElementSource(modalAudio);
        analyser = audioContext.createAnalyser();
        sourceNode.connect(analyser);
        analyser.connect(audioContext.destination);
        dataArray = new Uint8Array(analyser.frequencyBinCount);
      }

      const drawVisualizer = () => {
        if (!analyser) return;
        analyser.getByteFrequencyData(dataArray);

        const dpr = window.devicePixelRatio || 1;
        const displayWidth = canvas.clientWidth;
        const displayHeight = canvas.clientHeight;

        if (
          canvas.width !== displayWidth * dpr ||
          canvas.height !== displayHeight * dpr
        ) {
          canvas.width = displayWidth * dpr;
          canvas.height = displayHeight * dpr;
          ctx.scale(dpr, dpr);
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const barWidth = canvas.width / (dataArray.length / 5 / dpr);
        const amplificationFactor = 2.2;
        const maxBarHeight = canvas.height / dpr;

        dataArray.forEach((value, index) => {
          if (index % 2 !== 0) return;

          let adjustedValue = Math.pow(value, 0.85);
          let barHeight =
            (adjustedValue / 288) * maxBarHeight * amplificationFactor;

          if (barHeight > maxBarHeight) {
            barHeight = maxBarHeight;
          }

          const x = (index / 2) * barWidth;

          ctx.strokeStyle = "white";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, canvas.height / dpr);
          ctx.lineTo(x, canvas.height / dpr - barHeight);
          ctx.stroke();
        });

        requestAnimationFrame(drawVisualizer);
      };

      drawVisualizer();
    };

    openModalRef.current = openModal; // useRefにopenModalを格納する

    closeModal.addEventListener("click", () => {
      modal.classList.add("hidden");
      modalAudio.pause();
    });

    return () => {
      if (audioContext) {
        audioContext.close();
      }
      closeModal.removeEventListener("click", () => {});
    };
  }, []);

  // 楽曲データ
  // 楽曲データは src/t-hase/data/songs.js
  const soundList = songs;

  return (
    <div id="musicPage">
      {/* OGP設定 */}
      <Helmet>
        <title>Music | T.HASE</title>
        <meta property="og:title" content="Music | T.HASE" />
        <meta
          property="og:description"
          content="T.HASEが手がけた楽曲を試聴・配信リンクからチェックできます♪"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://t-hase.p-o.ltd/music" />
        <meta
          property="og:image"
          content="https://p-o.ltd/img/music_img/T_HASE_music_works_OGP_bunner_1200_628px.jpg?v=20250810"
        />
        <meta property="og:site_name" content="T.HASE" />
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Music | T.HASE" />
        <meta
          name="twitter:description"
          content="T.HASEが手がけた楽曲を試聴・配信リンクからチェックできます♪"
        />
        <meta
          name="twitter:image"
          content="https://p-o.ltd/img/music_img/T_HASE_music_works_OGP_bunner_1200_628px.jpg?v=20250810"
        />
        <link rel="canonical" href="https://t-hase.p-o.ltd/music" />
      </Helmet>

      {/* 背景：砂の惑星 */}
      <DesertSky />
      <MusicBassist />

      <main className="contents_inner">
        {/* リード文は仮。あとで差し替え */}
        <PageTitle
          no="01"
          en="Music"
          ja="音楽"
          lead="作詞・作曲・アレンジまで手がけたオリジナル楽曲です。ジャケットを押すと、その場で試聴できます。"
        />
        <div className="outer">
          <article className="">
            <div className="creditWrap">
              <p className="credit">
                All songs written, composed, programmed by
              </p>
              <div className="T_HASE_rogo">
                <img src={asset("/img/music_img/THASE_rogo_whi.svg")} alt="T.HASE" />
              </div>
            </div>
            <section className="soundSelection">
              <div className="soundList_wrap">
                <div className="soundList">
                  {soundList.map((song, index) => (
                    <div
                      key={index}
                      className="soundList-item js-scroll"
                      data-sound={song.sound}
                      data-image={song.image}
                    >
                      {/* 画像クリック時にモーダルを開く */}
                      <div
                        className="image-wrapper"
                        onClick={() =>
                          openModalRef.current(
                            song.sound,
                            song.title,
                            song.startTime,
                          )
                        }
                      >
                        {/* 小さな四角のタイルが集まって、ジャケットが組み上がる */}
                        <TileImage src={asset(song.image)} alt={song.title} className="soundList-image" />
                        <div className="soundModal_open">
                          <img src={asset("/img/soundModal_open.svg")} alt="" />
                        </div>
                      </div>

                      <div className="soundList-text">
                        <p className="soundList-title">{song.title}</p>
                        <ul className="store_lists">
                          {song.stores.map((store, idx) => (
                            <li key={idx}>
                              <a
                                href={store.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(event) => {
                                  event.stopPropagation(); // クリックイベントの伝播を防ぐ
                                  event.preventDefault(); // 既定の動作を防ぐ
                                  window.open(store.href, "_blank"); // 外部リンクを開く
                                }}
                              >
                                <img src={asset(store.icon)} alt={song.title} />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </article>
          {/* Produce：プロデュースしている Geminids2（曲の一覧の下） */}
          <section className="produce" aria-labelledby="produce-title">
            <p className="produce__label" id="produce-title">
              Produce
            </p>
            <a className="produce__card" href="https://geminids2.com" target="_blank" rel="noopener noreferrer">
              <img src={asset("/img/board_Gemi.jpg")} alt="Geminids2" />
              <span className="produce__body">
                <span className="produce__name">Geminids2</span>
                <span className="produce__text">
                  「宇宙でライブしたい！」がコンセプトのガールズボーカルユニット。楽曲制作を含め、トータルプロデュースしています。
                </span>
                <span className="produce__more">公式サイトを見る ↗</span>
              </span>
            </a>
          </section>
        </div>
      </main>
      <div id="musicModal" className="soundModal hidden">
        <div className="soundModal-content">
          <button id="closeModal" className="close-btn">
            <img src={asset("/img/soundModal_close.svg")} alt="閉じる" />
          </button>
          <h2 id="modalTitle" className="modal-title"></h2>
          <div className="visualizer-container">
            <canvas id="audioVisualizer"></canvas>
          </div>
          {/* 音源は p-o.ltd から読み込むため、ビジュアライザー用に CORS を有効にする */}
          <audio id="modalAudio" controls crossOrigin={isCrossOriginAssets ? "anonymous" : undefined}></audio>
        </div>
      </div>
    </div>
  );
}

export default Music;

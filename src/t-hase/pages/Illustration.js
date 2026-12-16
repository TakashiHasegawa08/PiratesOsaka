import React, { useEffect, useMemo, useRef, useState } from "react";
import Modal from "react-modal";
// 旧サイト（src/components/IllustrationWorks.js）の動きをそのまま使い、見た目だけ t-hase 用にしたもの
import PageTitle from "../components/PageTitle";
import SliceImage from "../components/SliceImage";
import SpaceSky from "../components/SpaceSky";
import { asset } from "../lib/asset";

Modal.setAppElement("#root"); // アプリのルート要素を指定

function IllustrationWorks() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null); // モーダルで表示中の画像（items の何番目か）
  const [scrollPos, setScrollPos] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  document.title = "Illustration | T.HASE";

  // 画像のある投稿だけを並べたリスト。一覧とモーダルの前後移動で共通に使う
  const items = useMemo(
    () =>
      posts
        .map((post, index) => {
          const media = post._embedded?.["wp:featuredmedia"]?.[0];
          return {
            id: post.id,
            thumbnailUrl: media?.media_details?.sizes?.thumbnail?.source_url,
            fullImageUrl: media?.source_url,
            altText: media?.alt_text,
            no: index + 1,
          };
        })
        .filter((item) => item.thumbnailUrl), // ★ 画像がない場合はスキップ！
    [posts]
  );
  const selectedImage = selectedIndex != null ? items[selectedIndex] : null;
  const canNav = items.length > 1;

  // 前後の画像へ。端まで行ったら反対側に戻る
  const showPrev = () =>
    setSelectedIndex((i) => (i == null ? i : (i - 1 + items.length) % items.length));
  const showNext = () => setSelectedIndex((i) => (i == null ? i : (i + 1) % items.length));

  // キーボードの ← → でも移動できる
  useEffect(() => {
    if (!modalIsOpen) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalIsOpen, items.length]);

  // スマホ：左右にスワイプで移動
  const touchX = useRef(null);
  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (!canNav || Math.abs(dx) < 50) return;
    if (dx > 0) showPrev();
    else showNext();
  };

  useEffect(() => {
    fetchPosts(page);
  }, [page]);

  const fetchPosts = async (pageNumber) => {
    try {
      // const apiUrl = `${process.env.REACT_APP_API_BASE_URL}/portfolio?per_page=30&page=${pageNumber}&_embed`;
      const apiUrl = `https://p-o.ltd/wp-json/wp/v2/portfolio?per_page=30&page=${pageNumber}&_embed`;
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      setPosts((prev) => [...prev, ...data]);

      if (data.length < 20) {
        setHasMore(false); // データが30件未満なら終了
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (index) => {
    const scrollbarWidth = getScrollbarWidth();
    setScrollPos(window.pageYOffset);
    document.body.style.overflow = "hidden";
    document.body.style.marginRight = `${scrollbarWidth}px`;
    setSelectedIndex(index);
    setModalIsOpen(true);
  };

  const closeModal = () => {
    document.body.style.overflow = "";
    document.body.style.marginRight = "";
    window.scrollTo(0, scrollPos);
    setModalIsOpen(false);
    setSelectedIndex(null);
  };

  const getScrollbarWidth = () => {
    const outer = document.createElement("div");
    outer.style.visibility = "hidden";
    outer.style.overflow = "scroll";
    document.body.appendChild(outer);

    const inner = document.createElement("div");
    outer.appendChild(inner);

    const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
    outer.parentNode.removeChild(outer);

    return scrollbarWidth;
  };

  const loadMorePosts = () => {
    setLoading(true);
    setPage((prev) => prev + 1);
  };

  return (
    <div id="illustPage">
      {/* 背景：宇宙 */}
      <SpaceSky />
      <main>
        <div className="contents_inner">
          {/* リード文は仮。あとで差し替え */}
          <PageTitle
            no="02"
            en="Illustration"
            ja="イラストレーション"
            lead="ジャケットやキャラクターのために描いたイラストです。画像を押すと大きく表示できます。"
          />
          <div className="creditWrap">
            <p className="credit">Illustration by</p>
            <div className="T_HASE_rogo">
              <img src={asset("/img/music_img/THASE_rogo_whi.svg")} alt="T.HASE" />
            </div>
          </div>
          <div className="gallery">
            {items.map((item, index) => (
              <div key={item.id} className="list js-scroll">
                <div className="gallery-item" onClick={() => openModal(index)}>
                  {/* 横の帯が左右からすべり込んで組み上がる。横に並んだ順に少しずつずらす */}
                  <SliceImage src={item.thumbnailUrl} alt={item.altText} delay={(index % 5) * 0.07} />
                </div>
              </div>
            ))}
          </div>

          <div id="load-more-container">
            {hasMore && !loading && (
              <button id="more-button" onClick={loadMorePosts}>
                view more images
                <img
                  src={asset("/img/illustrationWorks_img/more_arrow.svg")}
                  alt="開く"
                />
              </button>
            )}
            {hasMore && loading && (
              <p className="loading-message">読み込み中...</p> // ←追加
            )}
          </div>
        </div>

        {loading && <p className="loading">Loading...</p>}

        <Modal
          isOpen={modalIsOpen}
          onRequestClose={closeModal}
          contentLabel="Image Modal"
          className="modal-content"
          overlayClassName={`modal-overlay ${modalIsOpen ? "open" : ""}`}
          shouldCloseOnOverlayClick={true}
        >
          <div className="modal-main viewer">
            {/* 上の帯：番号と種類、閉じるボタン */}
            <div className="viewer__bar">
              <span className="viewer__no">IMG_{String(selectedImage?.no || 0).padStart(3, "0")}</span>
              <span className="viewer__kind">// ILLUSTRATION</span>
              {canNav && (
                <span className="viewer__count">
                  {String(selectedIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </span>
              )}
              <i className="viewer__rule" aria-hidden="true" />
              <button onClick={closeModal} className="viewer__close" aria-label="閉じる">
                <span aria-hidden="true" />
                <em>CLOSE</em>
              </button>
            </div>
            {/* 画像：四隅にカギの枠。開くと、光の線が上から下へ走りながら画像が現れる */}
            <div className="viewer__frame" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <i className="viewer__corner is-tl" aria-hidden="true" />
              <i className="viewer__corner is-tr" aria-hidden="true" />
              <i className="viewer__corner is-bl" aria-hidden="true" />
              <i className="viewer__corner is-br" aria-hidden="true" />
              {selectedImage && (
                <div className="viewer__img" key={selectedImage.fullImageUrl}>
                  {/* 読み込みが終わってから、光の線と一緒に現れる */}
                  <img
                    src={selectedImage.fullImageUrl}
                    alt={selectedImage.altText}
                    onLoad={(e) => e.currentTarget.parentElement.classList.add("is-loaded")}
                  />
                  <span className="viewer__scan" aria-hidden="true" />
                </div>
              )}
              {/* 前後の画像へ移動する矢印 */}
              {canNav && (
                <>
                  <button type="button" className="viewer__nav is-prev" onClick={showPrev} aria-label="前の画像">
                    <span aria-hidden="true" />
                  </button>
                  <button type="button" className="viewer__nav is-next" onClick={showNext} aria-label="次の画像">
                    <span aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            {selectedImage?.altText && <p className="viewer__caption">{selectedImage.altText}</p>}
          </div>
        </Modal>
      </main>
    </div>
  );
}

export default IllustrationWorks;

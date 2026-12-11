import React, { useEffect, useState } from "react";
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
  const [selectedImage, setSelectedImage] = useState(null);
  const [scrollPos, setScrollPos] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  document.title = "Illustration | T.HASE";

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

  const openModal = (image) => {
    const scrollbarWidth = getScrollbarWidth();
    setScrollPos(window.pageYOffset);
    document.body.style.overflow = "hidden";
    document.body.style.marginRight = `${scrollbarWidth}px`;
    setSelectedImage(image);
    setModalIsOpen(true);
  };

  const closeModal = () => {
    document.body.style.overflow = "";
    document.body.style.marginRight = "";
    window.scrollTo(0, scrollPos);
    setModalIsOpen(false);
    setSelectedImage(null);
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
            {posts.map((post, index) => {
              const thumbnailUrl =
                post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes
                  ?.thumbnail?.source_url;
              const fullImageUrl =
                post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
              const altText =
                post._embedded?.["wp:featuredmedia"]?.[0]?.alt_text;

              // ★ 画像がない場合はスキップ！
              if (!thumbnailUrl) return null;

              return (
                <div key={post.id} className="list js-scroll">
                  <div
                    className="gallery-item"
                    onClick={() => openModal({ fullImageUrl, altText, no: index + 1 })}
                  >
                    {/* 横の帯が左右からすべり込んで組み上がる。横に並んだ順に少しずつずらす */}
                    <SliceImage src={thumbnailUrl} alt={altText} delay={(index % 5) * 0.07} />
                  </div>
                </div>
              );
            })}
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
              <i className="viewer__rule" aria-hidden="true" />
              <button onClick={closeModal} className="viewer__close" aria-label="閉じる">
                <span aria-hidden="true" />
                <em>CLOSE</em>
              </button>
            </div>
            {/* 画像：四隅にカギの枠。開くと、光の線が上から下へ走りながら画像が現れる */}
            <div className="viewer__frame">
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
            </div>
            {selectedImage?.altText && <p className="viewer__caption">{selectedImage.altText}</p>}
          </div>
        </Modal>
      </main>
    </div>
  );
}

export default IllustrationWorks;

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StretchType from "../components/StretchType";
import Portrait from "../components/Portrait";
import SongButton from "../components/SongButton";
import { songs } from "../data/songs";
import { fetchIllustrations, fetchPosts, featured, decode, formatDate, postCategories } from "../lib/wp";
import usePageTitle from "../lib/usePageTitle";

export default function Home() {
  usePageTitle("");
  const [illusts, setIllusts] = useState([]);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchIllustrations({ perPage: 6 }).then((r) => setIllusts(r.data)).catch(() => {});
    fetchPosts({ perPage: 4 }).then((r) => setPosts(r.data)).catch(() => {});
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero__bio">
          <p>
            作曲とイラストレーションを中心に、
            <br />
            音と絵の両方でものをつくっています。
          </p>
          <p className="hero__roles">Music producer / Illustrator / Designer</p>
        </div>
        <Portrait />
        <StretchType text="T.HASE" className="hero__name" intro />
      </section>

      <section className="homeSection" aria-labelledby="home-music">
        <div className="homeSection__head">
          <h2 id="home-music">Music</h2>
          <p>ジャケットを押すと、その場で試聴できます。</p>
        </div>
        <ul className="songGrid songGrid--home">
          {songs.slice(0, 8).map((song) => (
            <li key={song.sound}>
              <SongButton song={song} />
              <p className="songGrid__title">{song.title}</p>
            </li>
          ))}
        </ul>
        <Link className="moreLink" to="/music">
          全{songs.length}曲を見る
        </Link>
      </section>

      <section className="homeSection" aria-labelledby="home-illust">
        <div className="homeSection__head">
          <h2 id="home-illust">Illustration</h2>
        </div>
        <ul className="illustGrid illustGrid--home">
          {illusts
            .map((p) => ({ id: p.id, img: featured(p, "medium") }))
            .filter((p) => p.img)
            .map((p) => (
              <li key={p.id}>
                <Link to="/illustration">
                  <img src={p.img.src} alt={p.img.alt} loading="lazy" />
                </Link>
              </li>
            ))}
        </ul>
        <Link className="moreLink" to="/illustration">
          イラストをすべて見る
        </Link>
      </section>

      <section className="homeSection" aria-labelledby="home-blog">
        <div className="homeSection__head">
          <h2 id="home-blog">Blog</h2>
        </div>
        <ul className="postList">
          {posts.map((post) => (
            <li key={post.id}>
              <Link to={`/post/${post.slug}`} className="postRow">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span className="postRow__title">{decode(post.title.rendered)}</span>
                <span className="postRow__cat">{postCategories(post)[0]?.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="moreLink" to="/blog">
          ブログをすべて見る
        </Link>
      </section>
    </div>
  );
}

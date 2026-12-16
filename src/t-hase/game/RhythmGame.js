// リズムゲーム本体：画面の切り替え（タイトル → 演奏 → 結果）と判定
//   操作：PC は D F J K、スマホは画面の4か所をタップ（同時押しも可）
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import { createAudio } from "./audio";
import { createGameScene } from "./scene";
import { LEVELS, SONG, buildNotes } from "./chart";

const KEYS = ["KeyD", "KeyF", "KeyJ", "KeyK"];
const KEY_LABEL = ["D", "F", "J", "K"];
const PERFECT = 0.05; // 判定の幅（秒）
const GOOD = 0.115;
const START_WAIT = 2.4; // 「スタート」から曲の頭までの秒数
const CAL_GAP = 0.6; // タイミング調整のメトロノームの間隔
const CAL_COUNT = 12;

// 結果の称号（スコアの下限、称号、ひとこと）
const RANKS = [
  [950000, "S", "バンマス", "文句なし。次のライブ、お願いします。"],
  [850000, "A", "スタジオミュージシャン", "安定感があります。呼ばれる人の演奏。"],
  [700000, "B", "バンドメンバー", "グルーヴしてます。あとは細部だけ。"],
  [500000, "C", "セッション仲間", "いいノリです。もう1曲いきましょう。"],
  [0, "D", "ノリノリの観客", "楽しんだもの勝ち。"],
];

const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : Number(v) || 0;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, String(v));
    } catch (e) {
      /* 保存できない環境ではそのまま */
    }
  },
};

export default function RhythmGame() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const scoreRef = useRef(null);
  const comboRef = useRef(null);
  const judgeRef = useRef(null);
  const barRef = useRef(null);
  const countRef = useRef(null);
  const keysRef = useRef(null);
  const game = useRef(null); // ゲームの中の状態（描画のたびに変わるので state にしない）

  const [screen, setScreen] = useState("title"); // title / loading / play / paused / result / calib
  const [level, setLevel] = useState("easy");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [offset, setOffset] = useState(() => store.get("thase-game-offset", 0)); // ms
  const [calMsg, setCalMsg] = useState("");
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const offsetRef = useRef(offset);
  offsetRef.current = offset;

  const go = useCallback((s) => {
    screenRef.current = s;
    setScreen(s);
  }, []);

  // ---- 3D の画面と、毎フレームの処理 ----
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = createGameScene(canvasRef.current, { reduced });
    const g = { scene, audio: null, notes: null, level: "easy", run: 0, stats: null, taps: null };
    game.current = g;
    const placeKeys = () => {
      scene.resize();
      scene.padPositions().forEach(([x, y], i) => {
        const el = keysRef.current?.children[i];
        if (el) el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      });
    };
    placeKeys();
    let raf = 0;
    let last = performance.now();
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = screenRef.current;
      if (g.audio) g.audio.tick(now);
      const playing = (s === "play" || s === "paused") && g.notes;
      const t = playing ? g.audio.timeAt(now) - offsetRef.current / 1000 : now / 1000;
      const beat = (t * SONG.bpm) / 60;
      if (playing && s === "play") {
        step(g, t);
        if (countRef.current) {
          // 曲が始まる前の READY の表示
          const txt = t < -0.6 ? "READY" : t < 0.5 ? "GO!" : "";
          if (countRef.current.textContent !== txt) countRef.current.textContent = txt;
        }
        if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, t / g.end))})`;
        if (t > g.end) finish(g);
      }
      scene.render({
        t,
        beat,
        notes: playing ? g.notes : null,
        lead: LEVELS[g.level].lead,
        dt,
        energy: playing ? Math.min(1, g.stats.combo / 50) : 0,
      });
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", placeKeys);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", placeKeys);
      scene.dispose();
      if (g.audio) g.audio.dispose();
      game.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 遊んでいる間は、スクロールを止めてヘッダーなどを隠す
  const busy = screen === "play" || screen === "paused" || screen === "loading" || screen === "calib";
  useEffect(() => {
    if (!busy) return undefined;
    window.scrollTo(0, 0);
    document.body.classList.add("is-gaming");
    document.body.style.overflow = "hidden";
    return () => {
      document.body.classList.remove("is-gaming");
      document.body.style.overflow = "";
    };
  }, [busy]);

  const showJudge = (text, cls) => {
    const el = judgeRef.current;
    if (!el) return;
    el.textContent = text;
    el.className = `rg__judge is-${cls}`;
    if (el.animate)
      el.animate(
        [
          { opacity: 1, transform: "scale(1.18)" },
          { opacity: 1, transform: "scale(1)", offset: 0.25 },
          { opacity: 0, transform: "scale(1)" },
        ],
        { duration: 480, fill: "forwards" },
      );
  };
  const points = (st, total) =>
    Math.round((900000 * (st.perfect + st.good * 0.6)) / total + (100000 * st.max) / total);
  const hud = (g) => {
    if (scoreRef.current) scoreRef.current.textContent = points(g.stats, g.notes.length).toLocaleString();
    if (comboRef.current) {
      comboRef.current.textContent = g.stats.combo >= 5 ? g.stats.combo : "";
      comboRef.current.parentElement.classList.toggle("is-on", g.stats.combo >= 5);
    }
  };

  // 通りすぎた音符をミスにする
  const step = (g, t) => {
    for (const n of g.notes) {
      if (n.t > t - GOOD) break;
      if (n.state !== 0) continue;
      n.state = 3;
      g.stats.miss += 1;
      g.stats.combo = 0;
      g.audio.muffle();
      showJudge("MISS", "miss");
      hud(g);
    }
  };

  const finish = (g) => {
    g.audio.stop();
    const score = points(g.stats, g.notes.length);
    const key = `thase-game-best-${g.level}`;
    const best = store.get(key, 0);
    if (score > best) store.set(key, score);
    setResult({ ...g.stats, score, best: Math.max(best, score), isBest: score > best && best > 0, total: g.notes.length });
    go("result");
  };

  // 押したとき。at：押した瞬間の時刻（performance.now と同じ時計）
  const hit = useCallback((lane, at) => {
    const g = game.current;
    if (!g || !g.audio) return;
    if (screenRef.current === "calib") {
      g.scene.press(lane);
      const t = g.audio.timeAt(at);
      const n = Math.round(t / CAL_GAP);
      if (g.taps && n >= 2 && n < CAL_COUNT) g.taps.push(t - n * CAL_GAP);
      return;
    }
    if (screenRef.current !== "play" || !g.notes) return;
    g.scene.press(lane);
    const t = g.audio.timeAt(at) - offsetRef.current / 1000;
    let target = null;
    for (const n of g.notes) {
      if (n.t > t + GOOD) break;
      if (n.lane !== lane || n.state !== 0 || Math.abs(n.t - t) > GOOD) continue;
      if (!target || Math.abs(n.t - t) < Math.abs(target.t - t)) target = n;
    }
    if (!target) return;
    const diff = t - target.t;
    const perfect = Math.abs(diff) <= PERFECT;
    target.state = 1;
    g.stats[perfect ? "perfect" : "good"] += 1;
    g.stats.combo += 1;
    g.stats.max = Math.max(g.stats.max, g.stats.combo);
    g.audio.tap(perfect);
    g.scene.hit(lane, perfect);
    if (perfect) showJudge("PERFECT", "perfect");
    else showJudge(diff < 0 ? "GOOD（早い）" : "GOOD（遅い）", "good");
    hud(g);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pause = useCallback(() => {
    if (screenRef.current !== "play") return;
    game.current.audio.suspend();
    go("paused");
  }, [go]);

  // ---- 入力 ----
  useEffect(() => {
    const onKey = (e) => {
      const s = screenRef.current;
      if (e.code === "Escape" && s === "play") return pause();
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return undefined;
      if (s !== "play" && s !== "calib") return undefined;
      const lane = KEYS.indexOf(e.code);
      if (lane >= 0) {
        e.preventDefault();
        hit(lane, e.timeStamp);
      } else if (s === "calib" && e.code === "Space") {
        e.preventDefault();
        hit(1, e.timeStamp);
      }
      return undefined;
    };
    const onHide = () => document.hidden && pause();
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [hit, pause]);

  const onPointerDown = (e) => {
    if (screenRef.current !== "play" && screenRef.current !== "calib") return;
    if (e.target.closest("button, a")) return;
    const r = stageRef.current.getBoundingClientRect();
    hit(game.current.scene.laneAt(e.clientX - r.left), e.timeStamp);
  };

  // 音を使う準備（ボタンを押したときに呼ぶ：ブラウザの決まりで、操作なしには音を出せない）
  const prepare = async () => {
    const g = game.current;
    if (!g.audio) g.audio = createAudio();
    await g.audio.resume();
    g.audio.tick(performance.now());
    return g;
  };

  const start = async (lv) => {
    setError("");
    setLevel(lv);
    go("loading");
    try {
      if (game.current.audio) game.current.audio.stop(); // 「最初から」のとき、前の曲を止めてから
      const g = await prepare();
      await g.audio.load(SONG.src);
      if (game.current !== g) return; // 読み込み中にページを離れた
      g.level = lv;
      g.notes = buildNotes(lv);
      g.end = g.notes[g.notes.length - 1].t + 1.8;
      g.stats = { perfect: 0, good: 0, miss: 0, combo: 0, max: 0 };
      g.audio.play(START_WAIT);
      go("play");
      hud(g);
    } catch (e) {
      setError("音源を読み込めませんでした。通信を確認して、もう一度お試しください。");
      go("title");
    }
  };

  const resume = async () => {
    await game.current.audio.resume();
    go("play");
  };
  const quit = async () => {
    const g = game.current;
    g.audio.stop();
    g.notes = null;
    await g.audio.resume();
    go("title");
  };

  // ---- タイミング調整 ----
  const calibrate = async () => {
    setCalMsg("");
    const g = await prepare();
    g.notes = null;
    g.taps = [];
    go("calib");
    g.audio.metronome(CAL_COUNT, CAL_GAP);
    const taps = g.taps;
    setTimeout(
      () => {
        if (game.current !== g || screenRef.current !== "calib" || g.taps !== taps) return;
        if (taps.length < 5) {
          setCalMsg("タップが少なくて測れませんでした。音に合わせて続けてタップしてください。");
          return;
        }
        const mid = [...taps].sort((a, b) => a - b)[Math.floor(taps.length / 2)];
        saveOffset(Math.round((mid * 1000) / 5) * 5);
        setCalMsg("測定できました。");
      },
      (0.5 + CAL_COUNT * CAL_GAP) * 1000 + 300,
    );
  };
  const saveOffset = (ms) => {
    const v = Math.max(-300, Math.min(300, ms));
    setOffset(v);
    store.set("thase-game-offset", v);
  };

  const rank = result && RANKS.find(([min]) => result.score >= min);

  return (
    <div ref={stageRef} className={`rg is-${screen}`} onPointerDown={onPointerDown}>
      <canvas ref={canvasRef} className="rg__gl" aria-hidden="true" />

      {/* 判定の丸の下に出すキーの文字（PC だけ） */}
      <div ref={keysRef} className={`rg__keys ${touch ? "is-touch" : ""}`} aria-hidden="true">
        {KEY_LABEL.map((k) => (
          <kbd key={k}>{k}</kbd>
        ))}
      </div>

      {(screen === "play" || screen === "paused") && (
        <div className="rg__hud">
          <div className="rg__progress">
            <i ref={barRef} />
          </div>
          <p className="rg__score">
            <small>SCORE</small>
            <span ref={scoreRef}>0</span>
          </p>
          <button type="button" className="rg__pause" onClick={pause} aria-label="一時停止">
            <i />
            <i />
          </button>
          <div className="rg__center">
            <p className="rg__combo">
              <span ref={comboRef} />
              <small>COMBO</small>
            </p>
            <p ref={judgeRef} className="rg__judge" />
          </div>
          <p ref={countRef} className="rg__count" />
        </div>
      )}

      {(screen === "title" || screen === "loading") && (
        <div className="rg__panel rg__title">
          <PageTitle no="06" en="Game" ja="ゲーム" lead="おまけのリズムゲーム。4本の弦を流れてくる音符を、丸に重なった瞬間に弾こう。" />
          <div className="rgSong">
            <img src={SONG.jacket} alt="" />
            <p>
              <b>{SONG.title}</b>
              <span>{SONG.artist}</span>
            </p>
          </div>
          <div className="rg__btns">
            {Object.entries(LEVELS).map(([k, l]) => (
              <button key={k} type="button" className="rgBtn is-primary" disabled={screen === "loading"} onClick={() => start(k)}>
                {screen === "loading" && level === k ? "読み込み中…" : l.label}
              </button>
            ))}
          </div>
          {error && (
            <p className="rg__error" role="alert">
              {error}
            </p>
          )}
          <p className="rg__how">
            {touch ? "画面を縦に4つに分けた場所をタップ。" : "D・F・J・K キー（クリックでも可）。Esc で一時停止。"}
            音が出ます。約50秒。
          </p>
          <button type="button" className="rg__textBtn" onClick={calibrate} disabled={screen === "loading"}>
            タイミングがずれるときは調整（いま {offset > 0 ? "+" : ""}
            {offset}ms）
          </button>
        </div>
      )}

      {screen === "calib" && (
        <div className="rg__panel rg__calib">
          <h2>タイミング調整</h2>
          <p>
            「ピッ」という音に合わせて、{touch ? "画面をタップ" : "スペースキーを押して"}してください。
            <br />
            Bluetooth のイヤホンは音が遅れて聞こえるので、つないだまま測るのがおすすめです。
          </p>
          <p className="rg__calMsg" role="status">
            {calMsg || "音を聞いて、続けてタップ…"}
          </p>
          {calMsg && (
            <>
              <div className="rg__adjust">
                <button type="button" onClick={() => saveOffset(offset - 5)} aria-label="5ミリ秒減らす">
                  −
                </button>
                <b>
                  {offset > 0 ? "+" : ""}
                  {offset}ms
                </b>
                <button type="button" onClick={() => saveOffset(offset + 5)} aria-label="5ミリ秒増やす">
                  ＋
                </button>
              </div>
              <div className="rg__btns">
                <button type="button" className="rgBtn is-primary" onClick={() => go("title")}>
                  これでOK
                </button>
                <button type="button" className="rgBtn" onClick={calibrate}>
                  もう一度測る
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {screen === "paused" && (
        <div className="rg__panel rg__paused" role="dialog" aria-label="一時停止中">
          <h2>一時停止</h2>
          <div className="rg__btns">
            <button type="button" className="rgBtn is-primary" onClick={resume} autoFocus>
              つづける
            </button>
            <button type="button" className="rgBtn" onClick={() => start(level)}>
              最初から
            </button>
            <button type="button" className="rgBtn" onClick={quit}>
              やめる
            </button>
          </div>
        </div>
      )}

      {screen === "result" && result && (
        <div className="rg__panel rg__result">
          <p className="rgRank">
            <b>{rank[1]}</b>
            <span>
              {rank[2]}
              <small>{rank[3]}</small>
            </span>
          </p>
          <p className="rgScore">
            {result.score.toLocaleString()}
            <small>{result.isBest ? "自己ベスト更新！" : `自己ベスト ${result.best.toLocaleString()}`}</small>
          </p>
          <dl className="rgStats">
            <div>
              <dt>PERFECT</dt>
              <dd>{result.perfect}</dd>
            </div>
            <div>
              <dt>GOOD</dt>
              <dd>{result.good}</dd>
            </div>
            <div>
              <dt>MISS</dt>
              <dd>{result.miss}</dd>
            </div>
            <div>
              <dt>最大コンボ</dt>
              <dd>
                {result.max}
                <small> / {result.total}</small>
              </dd>
            </div>
          </dl>
          <div className="rg__btns">
            <button type="button" className="rgBtn is-primary" onClick={() => start(level)}>
              もう一度（{LEVELS[level].label}）
            </button>
            <button type="button" className="rgBtn" onClick={() => go("title")}>
              難易度を選ぶ
            </button>
          </div>
          <div className="rgSong">
            <img src={SONG.jacket} alt="" />
            <p>
              <b>{SONG.title}</b>
              <span>{SONG.artist}</span>
              <span className="rgSong__links">
                <Link to="/music">この曲をフルで聴く</Link>
                <a href={SONG.link} target="_blank" rel="noopener noreferrer">
                  配信サイト ↗
                </a>
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

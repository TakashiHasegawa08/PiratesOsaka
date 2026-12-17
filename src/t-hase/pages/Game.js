import React, { useEffect, useRef, useState } from "react";
import { Panic } from "../game/panic";
import { draw } from "../game/screen";
import "../styles/game.scss";

const storageKey = "thase-panic-hi";
const keys = {
  ArrowLeft: "left", ArrowRight: "right", ArrowDown: "down",
  ArrowUp: "cw", KeyX: "cw", KeyZ: "ccw", Space: "drop", KeyP: "pause", Enter: "start",
};
const controls = [
  ["up", "右回転（上キー）", "cw"], ["left", "左へ"], ["right", "右へ"], ["down", "高速落下"],
  ["pause", "スタート・一時停止"], ["ccw", "左回転"], ["cw", "右回転"],
];

function readHigh() {
  try {
    const value = Number(localStorage.getItem(storageKey));
    if (Number.isSafeInteger(value) && value > 0) return value;
  } catch { /* ストレージが無効でもそのまま遊べる */ }
  return 0;
}

function saveHigh(value) {
  try {
    localStorage.setItem(storageKey, String(Math.max(value, readHigh())));
  } catch { /* このページを開いている間だけ記録する */ }
}

function run(canvas, setMode) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const game = new Panic(readHigh(), saveHigh);
  const held = new Map();
  const menu = document.querySelector(".siteHeader__menuBtn");
  let repeat = 0;
  let mode = "title";
  let last = performance.now();
  let elapsed = 0;
  let frame;

  function sync() {
    const next = game.paused ? "pause" : game.playing ? "playing" : game.phase;
    if (next !== mode) {
      mode = next;
      setMode(mode);
      held.clear();
    }
  }

  function press(id, action) {
    if (action === "title") {
      game.phase = "title";
      game.time = 0;
    } else if (!game.playing) {
      if (action === "start" || action === "pause") game.start();
    } else if (action === "pause" || (game.paused && action === "start")) {
      game.paused = !game.paused;
    } else if (!game.paused && action !== "start") {
      held.set(id, action);
      if (action === "left" || action === "right") repeat = 0.17;
      game.action(action);
    }
    sync();
  }

  function keydown(e) {
    if (menu?.getAttribute("aria-expanded") === "true") return;
    if (e.metaKey || e.altKey || e.ctrlKey || !keys[e.code]) return;
    if (e.target.closest("a,button") && ["Enter", "Space"].includes(e.code)) return;
    e.preventDefault();
    if (!e.repeat) press(e.code, keys[e.code]);
  }

  function keyup(e) {
    held.delete(e.code);
  }

  function pause() {
    held.clear();
    if (game.playing) game.paused = true;
    sync();
  }

  function visibility() {
    if (document.hidden) pause();
    last = performance.now();
  }

  function tick(dt) {
    let direction;
    let soft = false;
    for (const action of held.values()) {
      if (action === "down") soft = true;
      if (action === "left" || action === "right") direction = action;
    }
    if (direction && (repeat -= dt) <= 0) {
      game.action(direction);
      repeat = 0.078;
    }
    game.tick(dt, soft);
  }

  function animate(now) {
    elapsed += Math.min((now - last) / 1000, 0.2);
    last = now;
    const step = 1 / 120;
    while (elapsed >= step) {
      tick(step);
      elapsed -= step;
    }
    sync();
    draw(ctx, game);
    frame = requestAnimationFrame(animate);
  }

  menu?.addEventListener("click", pause);
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", visibility);
  frame = requestAnimationFrame(animate);
  return {
    press,
    release: id => held.delete(id),
    stop() {
      cancelAnimationFrame(frame);
      menu?.removeEventListener("click", pause);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}

export default function Game() {
  const canvas = useRef(null);
  const controller = useRef(null);
  const [mode, setMode] = useState("title");
  useEffect(() => {
    controller.current = run(canvas.current, setMode);
    return () => controller.current.stop();
  }, []);

  function pressPad(e, action) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    controller.current.press(e.pointerId, action);
  }
  function releasePad(e) {
    controller.current.release(e.pointerId);
  }
  function hit(action) {
    controller.current.press("screen", action);
  }

  return (
    <div className="panic">
      <div className="panic__console">
        <p className="panic__rule">同じ仲間をタテ・ヨコに4匹つなげよう</p>
        <div className="panic__screen">
          <canvas className="panic__canvas" width="240" height="240" ref={canvas} aria-label="THASE PANIC!!" />
          {(mode === "title" || mode === "pause") && (
            <button className="panic__hit" aria-label={mode === "title" ? "ゲーム開始" : "ゲーム再開"} onClick={() => hit("start")} />
          )}
          {mode === "over" && (
            <>
              <button className="panic__hit panic__hit--retry" aria-label="リトライ" onClick={() => hit("start")} />
              <button className="panic__hit panic__hit--title" aria-label="タイトルへ" onClick={() => hit("title")} />
            </>
          )}
        </div>
      </div>
      <div className="panic__pad" role="group" aria-label="ゲームコントローラー" onContextMenu={e => e.preventDefault()}>
        {controls.map(([button, name, action = button]) => (
          <button
            key={button}
            className={`panic__button panic__button--${button}`}
            aria-label={name}
            onPointerDown={e => pressPad(e, action)}
            onPointerUp={releasePad}
            onPointerCancel={releasePad}
            onLostPointerCapture={releasePad}
            onClick={e => {
              if (!e.detail) {
                hit(action);
                controller.current.release("screen");
              }
            }}
          >
            {button === "pause" && "START"}
            {(button === "cw" || button === "ccw") && (
              <>
                <svg
                  className={button === "ccw" ? "panic__turn panic__turn--left" : "panic__turn"}
                  viewBox="0 0 16 14"
                  aria-hidden="true"
                  shapeRendering="crispEdges"
                >
                  <path fill="currentColor" d="M10 0h2v2h2v2h2v2h-2v2h-2v2h-2V7H5v1H4v4h2v2H2v-2H0V7h2V5h2V4h6z" />
                </svg>
                {name}
              </>
            )}
          </button>
        ))}
      </div>
      <div className="panic__keys">
        <span><b className="panic__key">← →</b> 移動</span>
        <span><b className="panic__key">↓</b> 高速落下</span>
        <span><b className="panic__key">↑ / X</b> 右回転</span>
        <span><b className="panic__key">Z</b> 左回転</span>
        <span><b className="panic__key">SPACE</b> 一気に落下</span>
        <span><b className="panic__key">P</b> 一時停止</span>
      </div>
    </div>
  );
}

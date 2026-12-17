// PC だけの慣性スクロール（Lenis）
//   マウス・トラックパッドのときだけ使う。タッチ端末と「視差効果を減らす」設定では使わない
//   メニューやモーダルで body に overflow:hidden が付いている間は止める
import Lenis from "lenis";

let lenis = null;

export function initSmoothScroll() {
  const fine = window.matchMedia("(pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduced || lenis) return () => {};

  lenis = new Lenis({
    lerp: 0.09, // 小さいほどゆったり止まる（PO のサイトと同じ）
    wheelMultiplier: 1,
    allowNestedScroll: true, // 中だけスクロールする箱（メニュー、ガチャの一覧など）は普通に動かす
    prevent: (node) => !!node.closest && !!node.closest(".soundModal, [data-lenis-prevent]"),
  });
  window.__thLenis = lenis;

  let id = requestAnimationFrame(function raf(t) {
    lenis.raf(t);
    id = requestAnimationFrame(raf);
  });

  // body に overflow:hidden が付いたら止める、外れたら再開
  const sync = () => {
    const locked =
      document.body.style.overflow === "hidden" || document.documentElement.style.overflow === "hidden";
    if (locked) lenis.stop();
    else lenis.start();
  };
  const mo = new MutationObserver(sync);
  mo.observe(document.body, { attributes: true, attributeFilter: ["style"] });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });

  return () => {
    mo.disconnect();
    cancelAnimationFrame(id);
    lenis.destroy();
    lenis = null;
    delete window.__thLenis;
  };
}

// スクロール位置を動かす。慣性スクロール中なら Lenis 経由で（途中の動きと競合しないように）
export function scrollToY(y, smooth = false) {
  if (lenis) {
    // ページを移った直後は、前のページの長さのままで途中で止まることがあるので、測り直してから動かす
    lenis.resize();
    lenis.scrollTo(y, { immediate: !smooth, force: true });
    return;
  }
  window.scrollTo({ top: y, behavior: smooth ? "smooth" : "instant" });
}

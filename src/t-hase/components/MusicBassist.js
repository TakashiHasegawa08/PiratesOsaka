// Music ページの右下（TOP ボタンの上）に、ベースを弾く T.HASE を常に表示する
//   ・モデル：/models/thase_bass.glb（Tripo で作ったベースを持ったキャラクター。骨なし）
//   ・トップと同じトゥーン調＋輪郭線
//   ・左胸に PO のロゴ（胸の表面のすぐ前に置いた平らな板。形が崩れないように）
//   ・BPM に合わせて、跳ねる・沈む・左右に傾く。体の向きもゆっくり揺れる
//   ・ページが開いたとき、画面の外の上からストンと落ちてきて、弾んでから右下の定位置に収まる
//   ・「動きを減らす」設定では止める
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const MODEL_URL = "/models/thase_bass.glb?v=1";
const LOGO_URL = "/img/po_logo.svg";
const BPM = 112; // リズムの速さ
// 左右反転（false：モデル本来の向き＝右利き。ベースのネックが右／true：鏡像になり、ネックが左）
const MIRROR = false;
const SIDE = MIRROR ? -1 : 1;
const LIGHT = 0.9; // 全体の明るさ（背景に馴染みすぎないよう明るめ）

// ロゴの位置（モデルの高さを 1 としたときの値）。x：横（モデルはベースのネックまで含めて中央合わせなので、
//   胴体は x が −0.17〜0 あたり。−0.09 がファスナーとストラップの間の左胸）、y：高さ、size：幅
//   lift：体の表面からどれだけ浮かせるか
const LOGO = { x: -0.09, y: 0.668, size: 0.055, lift: 0.004 };

function makeGradient() {
  const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

// SVG のロゴを白く塗った画像（デカールに貼る）
function loadWhiteLogo(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = 512;
      const h = Math.round((img.height / img.width) * w) || 512;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.NoColorSpace;
      resolve({ texture: t, aspect: h / w });
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export default function MusicBassist() {
  const wrapRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
    const gradient = makeGradient();
    const outline = new THREE.MeshBasicMaterial({ color: 0x07080d, side: THREE.BackSide });
    outline.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace(
        "#include <begin_vertex>",
        "vec3 transformed = position + normalize(normal) * 0.0035;",
      );
    };

    // 光：夕方の砂漠のような暖かい光と、ピンクの縁の光
    scene.add(new THREE.AmbientLight(0xb8b0c6, 0.72 * LIGHT));
    const front = new THREE.DirectionalLight(0xffffff, 0.22 * LIGHT); // 正面からの補助光
    front.position.set(0, 0.6, 3);
    scene.add(front);
    const sun = new THREE.DirectionalLight(0xffe2b3, 1.1 * LIGHT);
    sun.position.set(1.5, 2, 2.5);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xff5aa8, 0.9 * LIGHT);
    rim.position.set(-2, 1, -1.5);
    scene.add(rim);

    const pivot = new THREE.Group(); // 足元を支点に、傾き・跳ねる
    scene.add(pivot);
    const turn = new THREE.Group(); // 体の向き
    pivot.add(turn);
    const flip = new THREE.Group(); // 左右反転
    flip.scale.x = SIDE;
    turn.add(flip);

    let raf = 0;
    let disposed = false;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    };
    resize();

    new GLTFLoader().load(MODEL_URL, async (gltf) => {
      if (disposed) return;
      const model = gltf.scene;
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const k = 1 / size.y; // 高さを 1 にそろえる
      model.scale.setScalar(k);
      model.position.set(-((box.min.x + box.max.x) / 2) * k, -box.min.y * k, -((box.min.z + box.max.z) / 2) * k);
      flip.add(model);
      model.updateMatrixWorld(true);

      const meshes = [];
      model.traverse((o) => o.isMesh && meshes.push(o));
      meshes.forEach((o) => {
        const src = o.material;
        if (src.map) src.map.colorSpace = THREE.NoColorSpace;
        o.material = new THREE.MeshToonMaterial({
          color: 0xffffff,
          map: src.map || null,
          normalMap: src.normalMap || null,
          gradientMap: gradient,
          side: THREE.FrontSide,
        });
        o.add(new THREE.Mesh(o.geometry, outline));
      });

      // 左胸の PO ロゴ：体の表面に沿わせて貼ると、服のしわやファスナーの段差で形が崩れるので、
      //   胸の表面のすぐ前に「平らな板」として置く。向きは、ロゴの周りに何本か光線を当てて取った
      //   体の表面の向きの平均（上は常に真上）。モデルの中に入れるので、体と一緒に動く
      const logo = await loadWhiteLogo(LOGO_URL);
      if (logo && !disposed) {
        const ray = new THREE.Raycaster();
        const back = new THREE.Vector3(0, 0, -1);
        const cast = (x, y) => {
          ray.set(new THREE.Vector3(x, y, 2), back);
          return ray.intersectObjects(meshes, false)[0] || null;
        };
        const geo = new THREE.PlaneGeometry(LOGO.size, LOGO.size * logo.aspect);
        const mat = new THREE.MeshBasicMaterial({
          map: logo.texture,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        });
        const plate = new THREE.Mesh(geo, mat);
        const place = (x, y) => {
          // 体の向き（turn）を正面に戻した状態で測る
          const ry = turn.rotation.y;
          turn.rotation.y = 0;
          scene.updateMatrixWorld(true);
          const center = cast(x, y);
          if (!center) {
            turn.rotation.y = ry;
            return false;
          }
          const r = LOGO.size * 0.5;
          const n = new THREE.Vector3();
          let front = -Infinity;
          [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].forEach(([dx, dy]) => {
            const h = cast(x + dx, y + dy);
            if (!h) return;
            n.add(h.face.normal.clone().transformDirection(h.object.matrixWorld));
            front = Math.max(front, h.point.z); // ロゴの範囲でいちばん手前にある表面
          });
          n.y = 0; // 上下には傾けない（ロゴがゆがんで見えないように）
          if (n.lengthSq() < 1e-6) n.set(0, 0, 1);
          n.normalize();
          // 体の表面より少しだけ手前に置く（曲面にめりこまないよう、範囲のいちばん手前の表面に合わせる）
          plate.position.set(center.point.x, center.point.y, Math.max(center.point.z, front)).addScaledVector(n, LOGO.lift);
          plate.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
          plate.scale.set(1, 1, 1);
          // モデルと一緒に動くように、モデルの中へ移す（ワールド → モデルの座標）
          model.updateMatrixWorld(true);
          plate.applyMatrix4(new THREE.Matrix4().copy(model.matrixWorld).invert());
          model.add(plate);
          turn.rotation.y = ry;
          return true;
        };
        place(LOGO.x * SIDE, LOGO.y); // 反転しているときは、左胸の位置も左右逆になる
      }

      camera.position.set(-0.25 * SIDE, 0.58, 3.3);
      camera.lookAt(0, 0.5, 0);

      // 登場：画面の外の上から、まっすぐストンと落ちてきて、着地で弾んで定位置に収まる
      if (!reduced && wrap.animate) {
        const r = wrap.getBoundingClientRect();
        const fromY = -(r.top + r.height + 40); // 画面の上の外
        wrap.animate(
          [
            { offset: 0, transform: `translateY(${fromY}px)`, easing: "cubic-bezier(0.55, 0, 1, 0.45)" }, // 加速しながら落ちる
            { offset: 0.5, transform: "translateY(0) scale(1.06, 0.88)", easing: "cubic-bezier(0, 0.55, 0.45, 1)" }, // 着地でつぶれる
            { offset: 0.7, transform: "translateY(-38px) scale(0.97, 1.04)", easing: "cubic-bezier(0.55, 0, 1, 0.45)" }, // 1回弾む
            { offset: 0.86, transform: "translateY(0) scale(1.03, 0.95)", easing: "cubic-bezier(0, 0.55, 0.45, 1)" },
            { offset: 0.94, transform: "translateY(-8px)" }, // 小さくもう1回
            { offset: 1, transform: "none" },
          ],
          { duration: 1100, fill: "backwards" },
        );
      }

      const start = performance.now();
      const frame = (now) => {
        raf = requestAnimationFrame(frame);
        if (document.hidden) return;
        const t = (now - start) / 1000;
        if (!reduced) {
          const beat = (t * BPM) / 60; // 拍の数
          const ph = beat % 1; // 拍の中の位置 0〜1
          const hit = Math.pow(1 - ph, 3); // 拍の頭で強く、すぐ減る
          const side = Math.floor(beat) % 2 === 0 ? 1 : -1; // 1拍ごとに左右
          pivot.position.y = Math.sin(ph * Math.PI) * 0.018; // 跳ねる
          pivot.scale.set(1 + hit * 0.025, 1 - hit * 0.035, 1 + hit * 0.025); // 拍の頭で沈む
          pivot.rotation.z = side * 0.035 * Math.sin(ph * Math.PI); // 左右に傾く
          turn.rotation.y = SIDE * (0.3 + Math.sin(t * 0.5) * 0.25); // 体の向きをゆっくり（右下にいるので、少し左＝ページの中を向く）
        } else {
          turn.rotation.y = SIDE * 0.3;
        }
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(frame);
    });

    window.addEventListener("resize", resize);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={wrapRef} className="musicBassist" aria-hidden="true" />;
}

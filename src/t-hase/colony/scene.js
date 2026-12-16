// =========================================================
// コロニーの縦穴（Three.js）
//   トゥーン調（段階的な影＋輪郭線）で、壁面・配管・光のライン・橋・底の地面と着地パッドを組む
//   createColonyScene(canvas) で作って、render(進み具合 0〜1, 時刻) を毎フレーム呼ぶ
//
//   ※ キャラクターは CHARACTER_URL の .glb（読み終わるまでは表示しない）
// =========================================================
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { bindLandingRig, landingAmount } from "./landing";
import { FACE_REGION } from "./face";
import { createSandDust } from "./sandDust";

// 試作（r128）と同じ色味にするため、色空間の変換を使わない
THREE.ColorManagement.enabled = false;
// 光の強さの倍率（試作の明るさに合わせた値。暗い・明るいと感じたらここで調整）
const LIGHT = 0.55;

export const CHARACTER_URL = "/models/thase.glb?v=3"; // 3D モデル
const CHARACTER_HEIGHT = 5.6; // キャラクターの背の高さ（大きくしたいときはここ）

const RAD = 40; // 縦穴の半径
const TOP = 10;
const BOT = -330; // 地面の高さ

// カメラの通り道：[進み具合, カメラの位置, 見る場所]
const KEYS = [
  [0, [0, 6, 0], [0, -200, 0.01]], // 真上から見下ろす
  [0.14, [0, 2, 0], [0, -200, 0.01]],
  [0.36, [0, -14, 0], [40, -18, 0]], // 回り込んで壁を横から見る
  [0.52, [6, -70, 3], [40, -74, 6]], // 壁に沿って下る
  [0.72, [8, -170, -4], [40, -176, -8]],
  [0.86, [10, -288, 14], [0, -318, 0]], // 地面が見えてくる
  [1, [6, BOT + 5.6, 11.5], [0, BOT + 3.3, 0]], // 着地したキャラクターに寄る
];
export const CHARACTER_IN = 0.19; // キャラクターが現れ始める（最初のワード「創り人。」が出たすぐあと。元は 0.3）
export const FALL_START = 0.8; // 落ち始める
export const TOUCH_DOWN = 0.93; // 着地
// 着地したあとの小さなダンス
const DANCE_EVERY = 7; // 何秒ごとに踊るか
const DANCE_LEN = 2.6; // 踊っている長さ（秒）
const DANCE_BPM = 112; // リズムの速さ

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => x * x * (3 - 2 * x);
const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);


function cameraAt(p) {
  let i = 1;
  while (i < KEYS.length - 1 && p > KEYS[i][0]) i++;
  const a = KEYS[i - 1];
  const b = KEYS[i];
  const t = smooth(clamp((p - a[0]) / (b[0] - a[0])));
  return [v3(a[1]).lerp(v3(b[1]), t), v3(a[2]).lerp(v3(b[2]), t)];
}

export function createColonyScene(canvas, { lite = false, reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: false });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(lite ? 1.5 : 2, window.devicePixelRatio || 1));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0d16);
  scene.fog = new THREE.Fog(0x0b0d16, 40, 210);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1500);

  // 乱数（毎回同じ配置になるよう固定のシード）
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // トゥーン調の材質（影を3段階に塗り分ける）
  const gradient = (() => {
    const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]);
    const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  })();
  const toon = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: gradient });
  // 輪郭線：少し大きくした裏面を黒で塗る
  const LINE = new THREE.MeshBasicMaterial({ color: 0x07080d, side: THREE.BackSide });
  // 読み込んだモデル用の輪郭線：頂点を法線方向に少し押し出して裏面を黒で塗る
  const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x07080d, side: THREE.BackSide });
  OUTLINE.onBeforeCompile = (sh) => {
    sh.vertexShader = FACE_REGION + sh.vertexShader.replace(
      "#include <begin_vertex>",
      "vec3 transformed = position + normalize(normal) * mix(0.006, 0.0015, faceRegion(position));",
    );
  };
  const softenFace = (material) => {
    const position = "varying vec3 vCharacterPosition;\n";
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = position + shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvCharacterPosition = position;",
      );
      shader.fragmentShader = position + FACE_REGION + shader.fragmentShader.replace(
        "#include <output_fragment>",
        `
          float skin = smoothstep(0.12, 0.32, diffuseColor.r);
          float fill = faceRegion(vCharacterPosition) * skin;
          vec3 faceColor = mix(diffuseColor.rgb, vec3(1.0, 0.97, 0.95), skin * 0.36);
          outgoingLight = mix(outgoingLight, faceColor, fill * 0.92);
          #include <output_fragment>
        `,
      );
    };
  };
  const glowBlue = new THREE.MeshBasicMaterial({ color: 0x9fd8ff });
  const glowPink = new THREE.MeshBasicMaterial({ color: 0xff5aa8 });

  // ---- 光 ----
  scene.add(new THREE.AmbientLight(0x6a78a8, 0.55 * LIGHT));
  const sun = new THREE.DirectionalLight(0xffffff, 0.9 * LIGHT);
  sun.position.set(-1, 2, 1);
  scene.add(sun);
  const pinkLight = new THREE.PointLight(0xe85298, 1.6 * LIGHT, 90, 1.5);
  scene.add(pinkLight);
  const padLight = new THREE.PointLight(0x9fd8ff, 1.4 * LIGHT, 70, 1.6);
  padLight.position.set(0, BOT + 12, 0);
  scene.add(padLight);

  // ---- テクスチャ（Nano Banana で作った壁・床の絵） ----
  const loader = new THREE.TextureLoader();
  const tex = (url, rx, ry) => {
    const t = loader.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = lite ? 2 : 8;
    return t;
  };
  const WALL_TEX = "/img/colony/wall.jpg";
  const FLOOR_TEX = "/img/colony/floor.jpg";
  // 壁の明るさ：テクスチャの色にかける色（白に近いほど明るい）
  const WALL_TINT = 0xb4bad0;

  // ---- 壁 ----
  const wallMat = toon(WALL_TINT);
  wallMat.map = tex(WALL_TEX, 8, 11);
  wallMat.side = THREE.BackSide;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, TOP - BOT, 48, 1, true), wallMat);
  wall.position.y = (TOP + BOT) / 2;
  scene.add(wall);

  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const V = new THREE.Vector3();
  const S = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  const box = new THREE.BoxGeometry(1, 1, 1);

  // 壁の内側に箱（パネル）をたくさん並べる。outline=true で輪郭線も付ける
  function placeOnWall(mat, n, make, outline) {
    const mesh = new THREE.InstancedMesh(box, mat, n);
    const line = outline ? new THREE.InstancedMesh(box, LINE, n) : null;
    for (let k = 0; k < n; k++) {
      const it = make();
      Q.setFromAxisAngle(UP, -it.a + Math.PI / 2);
      V.set(Math.cos(it.a) * it.r, it.y, Math.sin(it.a) * it.r);
      S.set(it.w, it.h, it.d);
      M.compose(V, Q, S);
      mesh.setMatrixAt(k, M);
      if (line) {
        S.set(it.w + 0.35, it.h + 0.35, it.d + 0.35);
        M.compose(V, Q, S);
        line.setMatrixAt(k, M);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
    if (line) {
      line.instanceMatrix.needsUpdate = true;
      scene.add(line);
    }
  }
  const wallY = () => TOP - rnd() * (TOP - BOT - 6);
  const panelMat = toon(0xd0d5e6);
  panelMat.map = tex(WALL_TEX, 0.35, 0.35);
  placeOnWall(panelMat, lite ? 900 : 1800, () => {
    const d = 0.8 + rnd() * 2.4;
    return { a: rnd() * Math.PI * 2, y: wallY(), r: RAD - d / 2, w: 2.5 + rnd() * 7, h: 2 + rnd() * 6, d };
  }, true);
  placeOnWall(toon(0x2a2f44), lite ? 350 : 700, () => {
    const d = 2.5 + rnd() * 4;
    return { a: rnd() * Math.PI * 2, y: wallY(), r: RAD - d / 2, w: 1 + rnd() * 2.5, h: 1 + rnd() * 2.5, d };
  }, true);
  placeOnWall(new THREE.MeshBasicMaterial({ color: 0xfff3a8 }), 420, () => ({
    a: rnd() * Math.PI * 2, y: wallY(), r: RAD - 3.4, w: 0.45, h: 0.45, d: 0.45,
  }), false);

  // 配管
  const pipeMat = toon(0x7c86a6);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + rnd() * 0.2;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, TOP - BOT, 10), pipeMat);
    pipe.position.set(Math.cos(a) * (RAD - 3.5), (TOP + BOT) / 2, Math.sin(a) * (RAD - 3.5));
    scene.add(pipe);
    const o = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, TOP - BOT, 10), LINE);
    o.position.copy(pipe.position);
    scene.add(o);
  }

  // 光のリング
  for (let y = 0; y > BOT + 10; y -= 26) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(RAD - 0.5, 0.32, 6, 96),
      Math.round(-y / 26) % 4 === 2 ? glowPink : glowBlue,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    scene.add(ring);
  }

  // 縦穴を渡る橋
  [-70, -150, -235].forEach((y, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(RAD * 2, 1.6, 3.4), toon(0x4a5372));
    b.position.y = y;
    b.rotation.y = i * 1.1;
    scene.add(b);
    const o = new THREE.Mesh(new THREE.BoxGeometry(RAD * 2, 2, 3.8), LINE);
    o.position.copy(b.position);
    o.rotation.copy(b.rotation);
    scene.add(o);
    const l = new THREE.Mesh(new THREE.BoxGeometry(RAD * 2 - 2, 0.2, 0.2), glowPink);
    l.position.set(0, y + 0.95, 0);
    l.rotation.y = i * 1.1;
    scene.add(l);
  });

  // ---- 底の地面と着地場所 ----
  const floorMat = toon(0xc4c9da);
  floorMat.map = tex(FLOOR_TEX, 5, 5);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(RAD, 64), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = BOT;
  scene.add(floor);
  // 着地場所：縦穴の一番底の床に直接、光の輪を描く（段差なし）
  [[8.2, 0.22, glowBlue], [5.2, 0.18, glowPink], [2.2, 0.14, glowBlue]].forEach(([r, t, m]) => {
    const g = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 64), m);
    g.rotation.x = Math.PI / 2;
    g.position.y = BOT + 0.06;
    scene.add(g);
  });
  // 床の矢印（Nano Banana の光るパーツ）：着地場所の中心を向けて8か所に並べる
  const chevronMat = new THREE.MeshBasicMaterial({
    map: loader.load("/img/colony/chevrons.jpg"),
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    fog: false,
  });
  const chevronGeo = new THREE.PlaneGeometry(4.6, 2);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * 15, BOT + 0.08, Math.sin(a) * 15);
    g.rotation.y = Math.PI - a; // 矢印の先を中心へ
    const c = new THREE.Mesh(chevronGeo, chevronMat);
    c.rotation.x = -Math.PI / 2;
    g.add(c);
    scene.add(g);
  }
  // 床に置いた大小の箱：メカっぽいパネルの絵を貼る
  const crateMat = toon(0xc9cee0);
  crateMat.map = tex(WALL_TEX, 0.5, 0.5);
  placeOnWall(crateMat, 14, () => {
    const s = 2 + rnd() * 3;
    return { a: rnd() * Math.PI * 2, y: BOT + s / 2, r: 20 + rnd() * 14, w: s * (1 + rnd()), h: s, d: s };
  }, true);

  // 冒頭の見下ろし：Nano Banana の俯瞰の絵を縦穴の奥に重ねて、奥行きを足す
  const deep = new THREE.Mesh(
    new THREE.CircleGeometry(RAD, 64),
    new THREE.MeshBasicMaterial({
      map: loader.load("/img/colony/topdown.jpg"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  );
  deep.rotation.x = -Math.PI / 2;
  deep.position.y = -148; // 手前に寄せるほど、冒頭で大きく見える（元は -190、いちばん大きくして -105）
  scene.add(deep);

  // 着地したときに広がる光の輪
  const dust = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.25, 6, 48),
    new THREE.MeshBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0, depthWrite: false }),
  );
  dust.rotation.x = Math.PI / 2;
  dust.position.y = BOT + 0.2;
  scene.add(dust);

  // 着地したときに足元から上がる薄い砂煙（調整は sandDust.js）
  const sandDust = createSandDust(scene, BOT, { lite });

  // ---- キャラクター（仮） ----
  const character = new THREE.Group();
  const body = new THREE.Group(); // つぶれる動きはこちらにかける
  character.add(body);
  const arms = [];
  let poseLanding = null;
  let modelScale = 1;
  let landingStart = null;
  let wasAboveLanding = false;
  // 仮の人形は使わない（3D モデルが読み終わるまでは何も出さない）
  body.position.y = 1.85;
  scene.add(character);

  if (CHARACTER_URL) {
    new GLTFLoader().load(CHARACTER_URL, (gltf) => {
      const model = gltf.scene;
      // 大きさをそろえる：足元を原点、高さを CHARACTER_HEIGHT に
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const k = CHARACTER_HEIGHT / size.y;
      modelScale = k;
      poseLanding = bindLandingRig(model);
      model.scale.setScalar(k);
      model.position.set(-((box.min.x + box.max.x) / 2) * k, -box.min.y * k - 1.85, -((box.min.z + box.max.z) / 2) * k);

      // 材質をトゥーン調に置きかえ（テクスチャはそのまま使う）、輪郭線を付ける
      const cache = {};
      const meshes = [];
      model.traverse((o) => {
        if (o.isMesh) meshes.push(o);
      });
      meshes.forEach((o) => {
        const src = o.material;
        // レンズなど、GLBでライティングを使わない材質は元の色で表示する。
        if (src.isMeshBasicMaterial) return;
        const glow = src.emissive && src.emissive.getHex() > 0 && !src.map;
        const key = src.uuid;
        if (!cache[key]) {
          if (src.map) src.map.colorSpace = THREE.NoColorSpace; // このシーンは色変換をしない設定
          const opts = { color: src.color, map: src.map || null };
          cache[key] = glow
            ? new THREE.MeshBasicMaterial(opts)
            : new THREE.MeshToonMaterial({ ...opts, normalMap: src.normalMap || null, gradientMap: gradient });
          if (!glow && src.map) softenFace(cache[key]);
        }
        o.material = cache[key];
        if (!glow) {
          const outline = o.isSkinnedMesh
            ? new THREE.SkinnedMesh(o.geometry, OUTLINE)
            : new THREE.Mesh(o.geometry, OUTLINE);
          o.add(outline);
          if (o.isSkinnedMesh) outline.bind(o.skeleton, o.bindMatrix);
        }
      });
      body.clear();
      arms.length = 0;
      body.add(model);
      // 腕が別パーツになっているモデルなら、肩を支点に動かす
      [["Arm_R", 1], ["Arm_L", -1]].forEach(([name, side]) => {
        const a = model.getObjectByName(name);
        if (a) {
          a.userData.side = side;
          arms.push(a);
        }
      });
    });
  }

  // カメラに付いてくるときのキャラクターの位置
  function followCamera(p) {
    const [pos, look] = cameraAt(p);
    const q = clamp((p - CHARACTER_IN) / 0.3);
    const fwd = look.clone().sub(pos).normalize();
    const side = new THREE.Vector3().crossVectors(fwd, UP).normalize();
    const at = pos
      .clone()
      .add(fwd.clone().multiplyScalar(7.2)) // カメラからの距離（小さいほど大きく映る）
      .add(side.clone().multiplyScalar(1.7 - q * 0.9))
      .add(new THREE.Vector3(0, (1 - smooth(clamp(q * 2.2))) * -9 - 3.9, 0));
    return { at, fwd, q };
  }

  const LAND = new THREE.Vector3(0, BOT, 0);
  const head = new THREE.Vector3();
  let width = 1;
  let height = 1;

  function resize(w, h) {
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // p：スクロールの進み具合（0〜1）、now：時刻（ms）
  function render(p, now) {
    const [pos, look] = cameraAt(p);
    camera.position.copy(pos);
    camera.lookAt(look);
    pinkLight.position.set(pos.x + 12, pos.y - 10, pos.z - 6);
    // 俯瞰の絵は、カメラが横を向くまでの間だけ見せる
    const dv = 1 - clamp((p - 0.06) / 0.16);
    deep.visible = dv > 0;
    deep.material.opacity = dv * 0.85;

    // キャラクター：現れて回る → 落ちる → 膝を使って着地する
    const f = followCamera(Math.min(p, FALL_START));
    const scale = 0.8 + smooth(clamp(f.q * 2)) * 0.35;
    let at;
    let rotY;
    let squash = 1;
    let armUp = 0;
    if (p < FALL_START) {
      at = f.at;
      at.y += Math.sin(now * 0.002) * 0.15;
      rotY = Math.atan2(-f.fwd.x, -f.fwd.z) + f.q * Math.PI * 2;
    } else {
      const t = clamp((p - FALL_START) / (TOUCH_DOWN - FALL_START));
      const s = f.at;
      at = new THREE.Vector3(
        s.x + (LAND.x - s.x) * smooth(t),
        s.y + (LAND.y - s.y) * t * t,
        s.z + (LAND.z - s.z) * smooth(t),
      );
      const base = Math.atan2(-f.fwd.x, -f.fwd.z);
      const toCamera = Math.atan2(pos.x - LAND.x, pos.z - LAND.z);
      rotY = base + Math.PI * 2 + (toCamera - base) * smooth(t);
      armUp = t < 1 ? smooth(t) : 0;
      if (p >= TOUCH_DOWN && !poseLanding && !reduced) {
        const k = clamp((p - TOUCH_DOWN) / 0.05);
        squash = 1 - Math.sin(k * Math.PI) * 0.28 * (1 - k * 0.5);
        armUp = Math.max(0, 1 - k * 3);
      }
    }
    if (p < TOUCH_DOWN) {
      landingStart = null;
    } else if (wasAboveLanding && !reduced) {
      landingStart = now;
    }
    wasAboveLanding = p < TOUCH_DOWN;
    const compression = landingStart === null ? 0 : landingAmount(now - landingStart);
    const landingDrop = poseLanding ? poseLanding(compression) * modelScale : 0;
    // 着地したあと：たまに小さく左右に揺れて踊る（DANCE_EVERY 秒ごとに DANCE_LEN 秒だけ）
    let sway = 0;
    let hop = 0;
    if (p >= TOUCH_DOWN + 0.05 && !reduced) {
      const tt = (now / 1000) % DANCE_EVERY;
      if (tt < DANCE_LEN) {
        const env = Math.sin((tt / DANCE_LEN) * Math.PI); // 入りと終わりはやわらかく
        const beat = tt * DANCE_BPM / 60; // 拍
        sway = env * 0.075 * Math.sin(beat * Math.PI); // 1拍ごとに左右へ
        hop = env * 0.12 * Math.abs(Math.sin(beat * Math.PI)); // 拍に合わせて小さく弾む
        rotY += env * 0.18 * Math.sin(beat * Math.PI * 0.5); // 体の向きも少しだけ
      }
    }
    character.position.copy(at);
    character.position.y += hop;
    character.rotation.y = rotY;
    character.rotation.z = sway;
    character.visible = f.q > 0 || p >= FALL_START;
    body.scale.set(scale * (2 - squash), scale * squash, scale * (2 - squash));
    body.position.y = 1.85 * scale * squash;
    arms.forEach((a) => (a.rotation.z = a.userData.side * (0.35 + armUp * 1.6)));

    sandDust.update(landingStart === null ? null : now - landingStart);
    const dk = clamp((p - TOUCH_DOWN) / 0.06);
    dust.material.opacity = p >= TOUCH_DOWN ? (1 - dk) * 0.8 : 0;
    dust.scale.setScalar(1 + dk * 7);

    renderer.render(scene, camera);

    // キャラクターの画面上の位置（スキル表示の引き出し線に使う）
    //   頭・胸・腰の高さ。胸と腰は、窓からの線がつながる場所
    const toScreen = (k) => {
      head.copy(character.position);
      head.y += (CHARACTER_HEIGHT * k - landingDrop) * scale;
      head.project(camera);
      return [(head.x * 0.5 + 0.5) * width, (-head.y * 0.5 + 0.5) * height];
    };
    const [headX, headY] = toScreen(0.88);
    const [, chestY] = toScreen(0.62);
    const [, waistY] = toScreen(0.47);
    return { headX, headY, chestY, waistY };
  }

  function dispose() {
    renderer.dispose();
    sandDust.dispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
  }

  return { resize, render, dispose };
}

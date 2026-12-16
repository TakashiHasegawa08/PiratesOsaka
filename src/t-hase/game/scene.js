// リズムゲームの 3D 画面
//   スペースコロニーの縦穴の中を、ベースの4本の弦がまっすぐ延びている。音符は奥から弦の上を流れてくる
//   奥では、ベースを持った T.HASE が曲のテンポで演奏している
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const MODEL_URL = "/models/thase_bass.glb?v=1";
const FAR = 44; // 音符が出てくる奥行き
const GAP = 1.15; // 弦の間隔
const COLORS = [0xff5aa8, 0x9fd8ff, 0xfff0b8, 0x8f9bff]; // E A D G
const laneX = (i) => (i - 1.5) * GAP;
const BG = 0x050815;

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  return new THREE.CanvasTexture(c);
}

// 縦穴の壁：パネルの継ぎ目・配管・窓の明かり
function wallTexture() {
  const t = canvasTexture(1024, 1024, (g, W, H) => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = "#101a36";
    g.fillRect(0, 0, W, H);
    for (let y = 0; y < 8; y++) {
      let x = 0;
      while (x < W) {
        const w = 64 * (1 + Math.floor(rnd() * 3));
        g.fillStyle = `rgba(${40 + rnd() * 40}, ${60 + rnd() * 46}, ${110 + rnd() * 60}, ${0.25 + rnd() * 0.5})`;
        g.fillRect(x + 3, y * 128 + 3, w - 6, 122);
        if (rnd() < 0.4) {
          g.fillStyle = "rgba(6, 10, 24, 0.7)";
          g.fillRect(x + 14, y * 128 + 24, w - 28, 12);
          g.fillRect(x + 14, y * 128 + 46, w - 28, 12);
        }
        if (rnd() < 0.34) {
          g.fillStyle = rnd() < 0.3 ? "#ff5aa8" : "#9fe0ff";
          for (let i = 0; i < 3; i++) g.fillRect(x + 16 + i * 16, y * 128 + 86, 9, 18);
        }
        x += w;
      }
    }
    [0, 512].forEach((y) => {
      g.fillStyle = "#070c1c";
      g.fillRect(0, y, W, 26);
      g.fillStyle = "#bfeaff";
      g.fillRect(0, y + 10, W, 5);
    });
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
}

export function createGameScene(canvas, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(BG);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(BG, 12, 74);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
  let disposed = false;

  // ---- 縦穴 ----
  const wall = wallTexture();
  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(15, 15, 110, 28, 1, true),
    new THREE.MeshBasicMaterial({ map: wall, side: THREE.BackSide }),
  );
  tube.rotation.x = Math.PI / 2;
  tube.position.set(0, 3, -45);
  scene.add(tube);

  const glowTex = canvasTexture(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.35, "rgba(255,255,255,0.35)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
  });
  const additive = (color, opacity) =>
    new THREE.MeshBasicMaterial({
      map: glowTex,
      color,
      opacity,
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
    });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), additive(0x5f9dff, 0.6));
  halo.position.set(0, 6, -FAR - 6);
  scene.add(halo);

  // ---- 指板と弦 ----
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(GAP * 4 + 0.3, FAR + 8),
    new THREE.MeshBasicMaterial({ color: 0x060a18, transparent: true, opacity: 0.84 }),
  );
  board.rotation.x = -Math.PI / 2;
  board.position.set(0, -0.06, -(FAR - 8) / 2);
  scene.add(board);
  [-1, 1].forEach((s) => {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, FAR + 8), new THREE.MeshBasicMaterial({ color: 0x9fd8ff }));
    edge.position.set(s * (GAP * 2 + 0.15), -0.03, -(FAR - 8) / 2);
    scene.add(edge);
  });

  // フレット（1拍ごとの横線）。曲に合わせて手前へ流れる
  const frets = Array.from({ length: 16 }, () => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(GAP * 4 + 0.2, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x7d93c8, transparent: true, opacity: 0.5 }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.04;
    scene.add(m);
    return m;
  });

  const SEG = 48;
  const strings = COLORS.map((color, i) => {
    const w = 0.065 - i * 0.011; // 低い弦ほど太い
    const geo = new THREE.PlaneGeometry(w, FAR + 8, 1, SEG);
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(laneX(i), 0, -(FAR - 8) / 2);
    scene.add(m);
    const pos = geo.attributes.position;
    return { geo, base: Float32Array.from(pos.array), amp: 0 };
  });

  // ---- 判定の位置（丸い受け皿）と、押したときの光 ----
  const ringGeo = new THREE.RingGeometry(0.4, 0.47, 40);
  const padGeo = new THREE.CircleGeometry(0.4, 40);
  const flashGeo = new THREE.PlaneGeometry(2.6, 2.6);
  const pads = COLORS.map((color, i) => {
    const g = new THREE.Group();
    g.position.set(laneX(i), 0.02, 0);
    g.rotation.x = -Math.PI / 2;
    const fill = new THREE.Mesh(padGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12 }));
    const flash = new THREE.Mesh(flashGeo, additive(color, 0));
    flash.position.z = 0.1;
    g.add(new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color })), fill, flash);
    scene.add(g);
    return { g, fill, flash, press: 0, hit: 0 };
  });

  // ---- 音符（使いまわす） ----
  const noteGeo = new THREE.CylinderGeometry(0.37, 0.43, 0.2, 28);
  const capGeo = new THREE.CircleGeometry(0.25, 24);
  capGeo.rotateX(-Math.PI / 2);
  const noteMats = COLORS.map((color) => new THREE.MeshBasicMaterial({ color, fog: false }));
  const capMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const pool = COLORS.map(() => []);
  const getNote = (lane, n) => {
    if (!pool[lane][n]) {
      const m = new THREE.Mesh(noteGeo, noteMats[lane]);
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.105;
      m.add(cap);
      m.position.x = laneX(lane);
      scene.add(m);
      pool[lane][n] = m;
    }
    return pool[lane][n];
  };

  // ---- ベースを弾く T.HASE ----
  scene.add(new THREE.AmbientLight(0xb8c0e6, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(2, 4, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff5aa8, 0.9);
  rim.position.set(-4, 3, -6);
  scene.add(rim);
  const player = new THREE.Group();
  player.position.set(0, 0, -FAR - 2);
  scene.add(player);
  const grad = new THREE.DataTexture(new Uint8Array([80, 80, 80, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  grad.needsUpdate = true;
  new GLTFLoader().load(
    MODEL_URL,
    (gltf) => {
      if (disposed) return;
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const k = 11 / (box.max.y - box.min.y);
      model.scale.setScalar(k);
      model.position.set((-(box.min.x + box.max.x) / 2) * k, -box.min.y * k, (-(box.min.z + box.max.z) / 2) * k);
      const meshes = [];
      model.traverse((o) => o.isMesh && meshes.push(o));
      const line = new THREE.MeshBasicMaterial({ color: 0x07080d, side: THREE.BackSide, fog: false });
      line.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normalize(normal) * 0.004;");
      };
      meshes.forEach((o) => {
        const { map } = o.material;
        if (map) map.colorSpace = THREE.NoColorSpace;
        o.material = new THREE.MeshToonMaterial({ map: map || null, gradientMap: grad, fog: false });
        o.add(new THREE.Mesh(o.geometry, line));
      });
      player.add(model);
    },
    undefined,
    () => {}, // モデルが読めなくてもゲームは遊べる
  );

  // ---- 画面の大きさに合わせてカメラを決める ----
  //   4本の弦が、スマホ（縦長）では画面の横幅いっぱい、PC では中央に収まるように
  let W = 1;
  let H = 1;
  const resize = () => {
    const r = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(W <= 768 ? 1.75 : 2, window.devicePixelRatio || 1));
    renderer.setSize(W, H, false);
    const aspect = W / H;
    const tall = aspect < 0.9;
    const fov = tall ? 60 : 50;
    const tan = Math.tan((fov * Math.PI) / 360);
    const need = GAP * 4 + 0.5;
    const d = Math.max(tall ? 6 : 6.4, need / (2 * tan * aspect));
    const a = ((tall ? 33 : 27) * Math.PI) / 180;
    const judge = tall ? 0.56 : 0.66; // 判定の位置：画面の中央から下へ（0〜1）
    camera.fov = fov;
    camera.aspect = aspect;
    camera.position.set(0, d * Math.sin(a), d * Math.cos(a));
    camera.rotation.set(-a + Math.atan(judge * tan), 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  resize();

  const v = new THREE.Vector3();
  return {
    resize,
    // 画面の横位置 → いちばん近い弦
    laneAt(x) {
      let best = 0;
      let dist = Infinity;
      for (let i = 0; i < 4; i++) {
        const px = ((v.set(laneX(i), 0, 0).project(camera).x + 1) / 2) * W;
        if (Math.abs(px - x) < dist) {
          dist = Math.abs(px - x);
          best = i;
        }
      }
      return best;
    },
    // 判定の丸の位置（画面の px）：キーの文字を重ねるため
    padPositions: () =>
      COLORS.map((_, i) => {
        v.set(laneX(i), 0, 0.95).project(camera);
        return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
      }),
    press(lane) {
      pads[lane].press = 1;
      strings[lane].amp = Math.max(strings[lane].amp, 0.5);
    },
    hit(lane, perfect) {
      pads[lane].hit = perfect ? 1 : 0.6;
      strings[lane].amp = 1;
    },
    // t：曲の時刻、notes：残っている音符、lead：奥から届くまでの秒数、beat：拍の数
    render({ t, beat, notes, lead, dt, energy }) {
      const used = [0, 0, 0, 0];
      if (notes) {
        for (const n of notes) {
          const left = n.t - t;
          if (left > lead) break;
          if (n.state !== 0 && n.state !== 3) continue;
          if (left < -0.25) continue;
          const m = getNote(n.lane, used[n.lane]++);
          m.visible = true;
          m.position.z = (-left / lead) * FAR;
          m.position.y = n.state === 3 ? left * 3 : 0.1; // 逃した音符は沈んでいく
        }
      }
      pool.forEach((list, i) => list.forEach((m, n) => n >= used[i] && (m.visible = false)));

      const speed = FAR / (lead * 127 / 60); // 1拍ぶんの長さ
      frets.forEach((m, i) => {
        const z = -((i + 1 - (((beat % 1) + 1) % 1)) * speed);
        m.visible = -z < FAR;
        m.position.z = z;
      });

      strings.forEach((s) => {
        if (s.amp <= 0) return;
        s.amp = s.amp < 0.02 ? 0 : s.amp * Math.exp(-dt * 7);
        const { array } = s.geo.attributes.position;
        for (let i = 0; i < array.length; i += 3) {
          const z = s.base[i + 2];
          array[i] = s.base[i] + Math.sin(z * 0.9 + t * 95) * Math.sin(((z + (FAR + 8) / 2) / (FAR + 8)) * Math.PI) * s.amp * 0.13;
        }
        s.geo.attributes.position.needsUpdate = true;
      });

      pads.forEach((p) => {
        p.press *= Math.exp(-dt * 10);
        p.hit *= Math.exp(-dt * 7);
        p.fill.material.opacity = 0.12 + p.press * 0.5;
        p.flash.material.opacity = p.hit;
        p.flash.scale.setScalar(0.7 + (1 - p.hit) * 0.9);
        p.g.scale.setScalar(1 - p.press * 0.08);
      });

      const ph = ((beat % 1) + 1) % 1;
      const pulse = Math.pow(1 - ph, 2);
      halo.material.opacity = 0.42 + (reduced ? 0 : pulse * 0.22) + energy * 0.2;
      if (!reduced) {
        wall.offset.y = -beat * 0.03;
        const side = Math.floor(beat) % 2 === 0 ? 1 : -1;
        player.position.y = Math.sin(ph * Math.PI) * 0.35;
        player.scale.set(1 + pulse * 0.03, 1 - pulse * 0.045, 1);
        player.rotation.z = side * 0.05 * Math.sin(ph * Math.PI);
        player.rotation.y = Math.sin(beat * 0.25) * 0.3;
      }
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
      grad.dispose();
      renderer.dispose();
    },
  };
}

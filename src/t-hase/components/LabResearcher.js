// ラボ（WEBサイト・アプリ）ページの右下に、研究員の T.HASE を常に表示する
//   ・モデル：トップと同じ /models/thase.glb（骨入り）。トップと同じトゥーン調＋輪郭線
//   ・ポーズ：右手のひらを上に向けて、浮かんだホログラム（ワイヤーの立体）を見せる。左手は腰に
//     → 骨の角度は下の POSE で調整できる（単位はラジアン。0.1 ≒ 6°）
//   ・ホログラムは右手の位置に追従して、ゆっくり回る。体は呼吸するように小さく揺れる
//   ・ページが開いたとき、下から光のスキャンで転送されてくるように現れる
//   ・「動きを減らす」設定では止める
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { FACE_REGION } from "../colony/face";

const MODEL_URL = "/models/thase.glb?v=3";
const LIGHT = 0.9;
const CYAN = 0x6ff3ff;

// ▼ ポーズ（骨の回転 [x, y, z]）
//   肩：x を−にすると腕が前へ、z を−（右腕）にすると横へ上がる　肘：x を−にすると前へ曲がる
const POSE = {
  Spine: [0.03, 0.1, 0],
  Head: [0.12, -0.3, 0.05], // 少しうつむいて、右手のホログラムを見る
  Shoulder_R: [-0.6, -0.4, 0.1], // 右腕：前へ出す
  Elbow_R: [-1.4, 0, 0], // 肘を曲げて、手のひらを胸の横に
  Hand_R: [0, 0, 0],
  Shoulder_L: [0.4, 0, 0.4], // 左腕：外へ開いて
  Elbow_L: [0, 0, -1.2], // 手を腰へ
  Thigh_R: [0, 0, 0.04],
  Thigh_L: [0, 0, -0.02],
};

// プロフィールでは、片手を腰に添えて少し首をかしげる立ち姿。
const PROFILE_POSE = {
  Spine: [0, -0.08, 0.025],
  Head: [0.02, 0.18, -0.08],
  Shoulder_R: [0.12, 0, -0.12],
  Elbow_R: [-0.18, 0, 0],
  Shoulder_L: [0.4, 0, 0.4],
  Elbow_L: [0, 0, -1.2],
  Thigh_R: [0, 0, 0.025],
  Thigh_L: [0, 0, -0.025],
};

// 手の一部の頂点が背骨の骨についていて、腕を上げると引き伸ばされるので、
// 腕の範囲（体の中心から横へ 0.12 より外・肩より下）の頂点は、その側の腕の骨だけにつけ直す
function fixArmWeights(mesh) {
  const g = mesh.geometry;
  const P = g.attributes.position;
  const J = g.attributes.skinIndex;
  const W = g.attributes.skinWeight;
  if (!P || !J || !W) return;
  const names = mesh.skeleton.bones.map((b) => b.name);
  const chain = (side) => ["Shoulder", "Elbow", "Hand"].map((n) => names.indexOf(`THASE_${n}_${side}`));
  const arms = { R: chain("R"), L: chain("L") };
  if ([...arms.R, ...arms.L].some((i) => i < 0)) return;
  // three r152 には getComponent が無いので、4つの成分を配列で読み書きする
  const read = (A, i) => [A.getX(i), A.getY(i), A.getZ(i), A.getW(i)];
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i);
    if (P.getY(i) > 0.6 || Math.abs(x) < 0.12) continue;
    const arm = x < 0 ? arms.R : arms.L;
    const j = read(J, i);
    const w = read(W, i).map((v, c) => (arm.includes(j[c]) ? v : 0));
    const sum = w[0] + w[1] + w[2] + w[3];
    if (sum < 0.001) {
      J.setXYZW(i, Math.abs(x) > 0.166 ? arm[2] : arm[1], 0, 0, 0);
      W.setXYZW(i, 1, 0, 0, 0);
    } else {
      W.setXYZW(i, w[0] / sum, w[1] / sum, w[2] / sum, w[3] / sum);
    }
  }
  J.needsUpdate = true;
  W.needsUpdate = true;
}

function makeGradient() {
  const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

// 顔まわりを少し明るく（トップと同じ処理）
function softenFace(material) {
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
}

// 手のひらの上に浮かぶホログラム：ワイヤーの正二十面体＋回る輪＋足元の光
function makeHologram() {
  const g = new THREE.Group();
  const lineMat = new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.95 });
  const ico = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.055, 0)), lineMat);
  g.add(ico);
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.03, 0),
    new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.35 }),
  );
  g.add(core);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.0018, 6, 64),
    new THREE.MeshBasicMaterial({ color: 0x9a8cff, transparent: true, opacity: 0.8 }),
  );
  ring.rotation.x = Math.PI / 2.4;
  g.add(ring);
  // 手のひらから立ちのぼる光（円すい）
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(0.06, 0.1, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: CYAN,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  beam.rotation.x = Math.PI; // 先を下（手のひら側）に
  beam.position.y = -0.07;
  g.add(beam);
  return { group: g, ico, core, ring };
}

export default function LabResearcher({ personality = false }) {
  const wrapRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pose = personality ? PROFILE_POSE : POSE;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
    const gradient = makeGradient();
    const outline = new THREE.MeshBasicMaterial({ color: 0x07080d, side: THREE.BackSide });
    outline.onBeforeCompile = (sh) => {
      sh.vertexShader = FACE_REGION + sh.vertexShader.replace(
        "#include <begin_vertex>",
        "vec3 transformed = position + normalize(normal) * mix(0.006, 0.0015, faceRegion(position));",
      );
    };

    // 光：ラボのシアンの光と、紫の縁の光
    scene.add(new THREE.AmbientLight(0xb4c4d6, 0.7 * LIGHT));
    const front = new THREE.DirectionalLight(0xffffff, 0.3 * LIGHT);
    front.position.set(0, 0.6, 3);
    scene.add(front);
    const key = new THREE.DirectionalLight(0xdff8ff, 1.0 * LIGHT);
    key.position.set(-1.5, 2, 2.5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x6ff3ff, 1.0 * LIGHT);
    rim.position.set(2, 1, -1.5);
    scene.add(rim);
    const rim2 = new THREE.DirectionalLight(0x9a8cff, 0.6 * LIGHT);
    rim2.position.set(-2, 0.5, -1.5);
    scene.add(rim2);

    const pivot = new THREE.Group();
    scene.add(pivot);
    const turn = new THREE.Group();
    pivot.add(turn);
    const holo = makeHologram();
    scene.add(holo.group);
    holo.group.visible = false;

    let raf = 0;
    let disposed = false;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    };
    resize();

    new GLTFLoader().load(MODEL_URL, (gltf) => {
      if (disposed) return;
      const model = gltf.scene;
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const k = 1 / size.y; // 高さを 1 にそろえる
      model.scale.setScalar(k);
      model.position.set(-((box.min.x + box.max.x) / 2) * k, -box.min.y * k, -((box.min.z + box.max.z) / 2) * k);
      turn.add(model);

      const meshes = [];
      model.traverse((o) => o.isMesh && meshes.push(o));
      meshes.forEach((o) => {
        const src = o.material;
        if (src.isMeshBasicMaterial) return;
        if (src.map) src.map.colorSpace = THREE.NoColorSpace;
        const mat = new THREE.MeshToonMaterial({
          color: src.color,
          map: src.map || null,
          normalMap: src.normalMap || null,
          gradientMap: gradient,
        });
        if (src.map) softenFace(mat);
        if (o.isSkinnedMesh) fixArmWeights(o);
        o.material = mat;
        const line = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, outline) : new THREE.Mesh(o.geometry, outline);
        o.add(line);
        if (o.isSkinnedMesh) line.bind(o.skeleton, o.bindMatrix);
        o.frustumCulled = false;
        line.frustumCulled = false;
      });

      // 骨を集めて、ポーズの元になる向きを覚えておく
      const bones = {};
      Object.keys(pose).forEach((name) => {
        const b = model.getObjectByName(`THASE_${name}`);
        if (b) bones[name] = { bone: b, rest: b.quaternion.clone() };
      });
      const hand = model.getObjectByName("THASE_Hand_R");
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      const applyPose = (t) => {
        Object.entries(bones).forEach(([name, { bone, rest }]) => {
          const [x, y, z] = pose[name];
          // 呼吸：背骨と頭、腕を少しだけ揺らす
          const br = reduced ? 0 : Math.sin(t * 1.6);
          const dx = name === "Spine" ? br * 0.015 : name === "Head" ? Math.sin(t * 0.9) * 0.03 : name.startsWith("Shoulder") ? br * 0.02 : 0;
          const dy = name === "Head" ? Math.sin(t * 0.55) * 0.08 : 0;
          e.set(x + dx, y + dy, z);
          bone.quaternion.copy(rest).multiply(q.setFromEuler(e));
        });
      };
      // 開発中だけ：ブラウザのコンソールからポーズを調整できるように
      if (!personality && process.env.NODE_ENV !== "production") window.__labPose = POSE;

      camera.position.set(0.15, 0.6, 3.3);
      camera.lookAt(0, 0.5, 0);

      // 登場：下から光のスキャンで転送されてくる
      if (!reduced && wrap.animate) {
        wrap.animate(
          [
            { clipPath: "inset(100% 0 0 0)", filter: "brightness(3) drop-shadow(0 0 12px #6ff3ff)" },
            { clipPath: "inset(0 0 0 0)", filter: "brightness(1.8) drop-shadow(0 0 12px #6ff3ff)", offset: 0.6 },
            { clipPath: "inset(0 0 0 0)", filter: "brightness(1) drop-shadow(0 0 0 transparent)" },
          ],
          { duration: 1400, easing: "cubic-bezier(0.6, 0, 0.3, 1)", fill: "backwards", delay: 300 },
        );
      }

      const hp = new THREE.Vector3();
      const start = performance.now();
      const frame = (now) => {
        raf = requestAnimationFrame(frame);
        if (document.hidden) return;
        const t = (now - start) / 1000;
        applyPose(t);
        pivot.position.y = reduced ? 0 : Math.sin(t * 1.6) * 0.004;
        turn.rotation.y = -0.35 + (reduced ? 0 : Math.sin(t * 0.4) * 0.12); // 右下にいるので、少し左＝ページの中を向く
        // ホログラム：右手の少し上に浮かべて回す
        if (hand && !personality) {
          scene.updateMatrixWorld(true);
          hand.getWorldPosition(hp);
          holo.group.visible = true;
          holo.group.position.set(hp.x, hp.y + 0.12 + (reduced ? 0 : Math.sin(t * 2) * 0.008), hp.z);
          if (!reduced) {
            holo.ico.rotation.set(t * 0.6, t * 0.9, 0);
            holo.core.rotation.set(-t * 0.8, t * 0.5, 0);
            holo.ring.rotation.z = t * 1.4;
            holo.core.material.opacity = 0.25 + Math.sin(t * 3) * 0.12;
          }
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
  }, [personality]);

  return <div ref={wrapRef} className={personality ? "personalityCharacter" : "labResearcher"} aria-hidden="true" />;
}

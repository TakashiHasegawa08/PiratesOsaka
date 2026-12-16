// 着地した瞬間に足元から広がる砂煙（トゥーン調）
//   控えめに、足元だけにふわっと薄く出す。煙の絵はキャンバスで描く
//   createSandDust(scene, 床の高さ) で作り、update(着地からの経過ms) を毎フレーム呼ぶ（null で非表示）
import * as THREE from "three";

// ---- 調整するところ ----
const LIFE = 900; // 煙が消えるまでの長さ（ms）
const SPREAD = 2.6; // 広がる距離（大きいほど遠くまで）
const SIZE = 1.1; // 煙ひとつの大きさ
const OPACITY = 0.38; // 濃さ
const LIGHT = "#d8d2cf"; // 煙の明るい面
const SHADE = "#aaa3a8"; // 煙の影の面

const clamp = (x) => Math.min(1, Math.max(0, x));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

// 丸を重ねた煙の絵。影 → 明るい面の順に塗り、影は下側にだけ残す
function puffTexture(rnd) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const blobs = [[64, 66, 30]];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + rnd() * 0.4;
    blobs.push([64 + Math.cos(a) * 27, 66 + Math.sin(a) * 23, 15 + rnd() * 9]);
  }
  const paint = (color, grow, dx, dy) => {
    g.fillStyle = color;
    blobs.forEach(([x, y, r]) => {
      g.beginPath();
      g.arc(x + dx, y + dy, r + grow, 0, Math.PI * 2);
      g.fill();
    });
  };
  paint(SHADE, 0, 0, 0);
  g.globalCompositeOperation = "source-atop";
  paint(LIGHT, -4, -3, -9);
  return new THREE.CanvasTexture(c);
}

export function createSandDust(scene, floorY, { lite = false } = {}) {
  let seed = 23;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const group = new THREE.Group();
  group.position.y = floorY;
  group.visible = false;
  scene.add(group);

  const textures = [0, 1, 2].map(() => puffTexture(rnd));
  const count = lite ? 16 : 22;
  const puffs = Array.from({ length: count }, (_, i) => {
    const material = new THREE.SpriteMaterial({
      map: textures[i % 3],
      transparent: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    group.add(sprite);
    return {
      sprite,
      angle: (i / count) * Math.PI * 2 * 5 + (rnd() - 0.5) * 0.6, // 5周に分けて、並びが輪に見えないように
      reach: SPREAD * (0.15 + rnd() * 0.85),
      size: SIZE * (0.45 + rnd() * 0.75),
      rise: rnd() * 0.3,
      spin: (rnd() - 0.5) * 0.9,
      delay: rnd() * 90,
      life: LIFE * (0.65 + rnd() * 0.35),
    };
  });

  function update(elapsed) {
    group.visible = elapsed !== null && elapsed < LIFE + 100;
    if (!group.visible) return;

    puffs.forEach(({ sprite, angle, reach, size, rise, spin, delay, life }) => {
      const t = clamp((elapsed - delay) / life);
      const out = easeOut(t);
      // すぐにふくらんで、消えぎわに少ししぼむ
      const s = size * (0.35 + 0.65 * easeOut(clamp(t * 3))) * (1 - 0.35 * clamp((t - 0.55) / 0.45));
      const r = 0.5 + reach * out;
      sprite.visible = elapsed >= delay && t < 1;
      sprite.position.set(Math.cos(angle) * r, s * 0.5 + rise * out, Math.sin(angle) * r);
      sprite.scale.setScalar(s);
      sprite.material.rotation = spin * out;
      sprite.material.opacity = OPACITY * (1 - clamp((t - 0.4) / 0.6));
    });
  }

  function dispose() {
    textures.forEach((t) => t.dispose());
    puffs.forEach(({ sprite }) => sprite.material.dispose());
  }

  return { update, dispose };
}

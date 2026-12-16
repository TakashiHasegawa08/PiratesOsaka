// 音そのものがエネルギー体になったような球体ビジュアライザー（Music のモーダル用）
// ・キック（40〜120Hz の立ち上がり）で球全体が膨張
// ・ベース（60〜250Hz）の量で表面がうねって変形
// ・高音域（4k〜14kHz）に反応して粒子が外へ飛び散る
import * as THREE from "three";

// 3D Simplex noise（Ashima Arts / Stefan Gustavson, MIT）
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(
    i.z+vec4(0.0,i1.z,i2.z,1.0))
    +i.y+vec4(0.0,i1.y,i2.y,1.0))
    +i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const VERT = /* glsl */ `
uniform float uTime;
uniform float uKick;   // 0..1 キックの膨張
uniform float uBass;   // 0..1 ベースの変形量
uniform float uHigh;   // 0..1 高音の飛散量
uniform float uLevel;  // 0..1 全体の音量
uniform float uPixelRatio;
uniform float uSize;
attribute vec4 aRand;
varying vec3 vColor;
varying float vAlpha;
${NOISE}
void main(){
  vec3 dir = normalize(position);
  float t = uTime;

  // 表面を流れるリボン状の帯（ノイズの等高線に粒子が集まって見える）
  vec3 q = dir * 1.5 + vec3(0.0, t * 0.07, t * 0.05);
  float n1 = snoise(q);
  float n2 = snoise(dir * 3.0 - vec3(t * 0.11, 0.0, t * 0.06) + n1 * 0.7);
  float band = abs(sin(n1 * 3.4 + n2 * 0.9 + t * 0.25));
  float ribbon = pow(1.0 - band, 5.0);

  // 殻の厚み（帯の部分は少し厚く、ふわっと立体的に）
  float shell = (aRand.x - 0.5) * (0.05 + ribbon * 0.16);

  // ベース：球の輪郭は保ったまま、表面がさざ波のように揺れる
  float wobble = snoise(dir * 2.4 + vec3(t * 0.45));
  float disp = n2 * 0.03 + wobble * uBass * 0.07 + sin(dir.y * 7.0 + t * 2.4) * uBass * 0.015;
  float r = 1.0 + shell + disp;

  // 全体の膨らみ：ベースと音量でじわっと、キックでぐっと（形は球のまま均等に拡大）
  r *= 1.0 + uBass * 0.12 + uLevel * 0.06 + uKick * 0.22;

  // 高音：一部の粒子が外へ飛び散る（粒子ごとに飛び方を変える）
  float picked = smoothstep(0.8, 0.9, aRand.y);
  float sc = uHigh * picked * (0.12 + aRand.z * aRand.z * 0.95);
  vec3 jitter = vec3(
    snoise(dir * 6.0 + t * 0.8),
    snoise(dir * 6.0 + t * 0.8 + 17.0),
    snoise(dir * 6.0 + t * 0.8 + 31.0)
  );
  vec3 pos = dir * (r + sc) + jitter * sc * 0.35;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  // 粒子の大小：ほとんどは細かい粒、ごく一部だけ大きな光の粒（重い裾の分布）
  float big = pow(aRand.w, 40.0);
  float size = uSize * (0.35 + aRand.w * 0.6 + big * 5.0) * (1.0 + sc * 0.6 + uKick * 0.2);
  gl_PointSize = size * uPixelRatio * (4.2 / -mv.z);

  // 色：水色 → 紫 → ピンク のグラデーション。場所（ノイズ）＋粒子ごとのばらつきで色を散らす
  vec3 cyan   = vec3(0.30, 0.82, 1.00); // 水色
  vec3 purple = vec3(0.60, 0.36, 1.00); // 紫（中間色）
  vec3 pink   = vec3(1.00, 0.34, 0.74); // ピンク
  vec3 white  = vec3(1.0, 0.96, 1.0);
  float hue = smoothstep(-0.42, 0.42, snoise(dir * 1.3 + vec3(5.0, t * 0.05, 0.0)));
  hue = clamp(hue + (aRand.z - 0.5) * 0.5, 0.0, 1.0);
  vec3 col = hue < 0.5 ? mix(cyan, purple, hue * 2.0) : mix(purple, pink, (hue - 0.5) * 2.0);
  // 帯の芯と一部の粒子だけ白く光らせる（白くなりすぎないよう控えめに）
  col = mix(col, white, clamp(pow(ribbon, 4.0) * 0.3 + step(0.96, fract(aRand.x * 7.31)) * 0.35, 0.0, 1.0));
  col = mix(col, white, clamp(sc * 0.15, 0.0, 0.2));
  vColor = col * (1.3 + uLevel * 0.4 + uKick * 0.4);

  // 帯以外はうっすらとした粒子（ダスト）。飛んだ粒子は遠くへ行くほど消える
  float a = mix(0.05, 1.0, ribbon);
  a = max(a, picked * smoothstep(0.05, 0.4, sc) * 0.45);
  a *= 1.0 - smoothstep(0.35, 1.05, sc);
  // 奥側を少し暗くして奥行きを出す
  a *= 0.55 + 0.45 * smoothstep(-1.2, 0.4, mv.z + 4.2);
  // 大きな粒はぼんやり光らせる（明るすぎて白飛びしないように）
  a *= mix(1.0, 0.45, smoothstep(0.1, 1.0, big));
  a = max(a, big * 0.3);
  vAlpha = a;
}
`;

const FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float soft = 1.0 - smoothstep(0.15, 0.5, d);
  gl_FragColor = vec4(vColor, min(1.0, vAlpha * soft));
}
`;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => {
  const x = clamp01((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};

/**
 * @param {HTMLCanvasElement} canvas
 * @param {() => AnalyserNode | null} getAnalyser
 */
export function createEnergyOrb(canvas, getAnalyser) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true });
  } catch (e) {
    console.warn("EnergyOrb: WebGL が使えないためビジュアライザーを省略します", e);
    return { start() {}, stop() {}, dispose() {} };
  }
  renderer.setClearColor(0x000000, 0);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 5.2);

  // 粒子：球面上にほぼ均等（フィボナッチ球）に配置
  const isSmall = Math.min(window.innerWidth, window.innerHeight) < 700;
  const COUNT = isSmall ? 45000 : 110000;
  const positions = new Float32Array(COUNT * 3);
  const rands = new Float32Array(COUNT * 4);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i / (COUNT - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i + (Math.random() - 0.5) * 0.6;
    positions[i * 3] = Math.cos(th) * rad;
    positions[i * 3 + 1] = y + (Math.random() - 0.5) * 0.004;
    positions[i * 3 + 2] = Math.sin(th) * rad;
    rands[i * 4] = Math.random();
    rands[i * 4 + 1] = Math.random();
    rands[i * 4 + 2] = Math.random();
    rands[i * 4 + 3] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aRand", new THREE.BufferAttribute(rands, 4));

  const uniforms = {
    uTime: { value: 0 },
    uKick: { value: 0 },
    uBass: { value: 0 },
    uHigh: { value: 0 },
    uLevel: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uSize: { value: isSmall ? 2.6 : 2.2 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.rotation.x = 0.35;
  scene.add(points);

  // サイズ合わせ
  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // 縦長（スマホ）でも球がはみ出さないよう距離を調整
    camera.position.z = w / h < 1 ? 5.2 / Math.max(w / h, 0.55) : 5.2;
    camera.updateProjectionMatrix();
  };
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  ro?.observe(canvas);
  resize();

  // 音の解析用の状態
  let data = null;
  const s = {
    kickAvg: 0.5, kickPrev: 0, kickEnv: 0,
    bass: 0, high: 0, highAvg: 0.2, highEnv: 0, level: 0,
  };
  const band = (arr, binHz, lo, hi) => {
    const i0 = Math.max(1, Math.floor(lo / binHz));
    const i1 = Math.min(arr.length - 1, Math.ceil(hi / binHz));
    let sum = 0;
    for (let i = i0; i <= i1; i++) sum += arr[i];
    return sum / ((i1 - i0 + 1) * 255);
  };

  let raf = 0;
  let last = 0;
  let running = false;

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;

    const analyser = getAnalyser();
    let kickRaw = 0, bassRaw = 0, highRaw = 0, levelRaw = 0;
    if (analyser) {
      if (!data || data.length !== analyser.frequencyBinCount) {
        data = new Uint8Array(analyser.frequencyBinCount);
      }
      analyser.getByteFrequencyData(data);
      const binHz = analyser.context.sampleRate / analyser.fftSize;
      kickRaw = band(data, binHz, 40, 120);
      bassRaw = band(data, binHz, 60, 250);
      highRaw = band(data, binHz, 4000, 14000);
      levelRaw = band(data, binHz, 30, 16000);
    }

    // キック：平均より急に跳ねた瞬間を拾って、すっと戻す
    const flux = kickRaw - s.kickPrev;
    s.kickPrev = kickRaw;
    s.kickAvg += (kickRaw - s.kickAvg) * Math.min(1, dt * 1.5);
    if (flux > 0.025 && kickRaw > s.kickAvg * 1.06 && kickRaw > 0.35) {
      s.kickEnv = Math.max(s.kickEnv, clamp01((kickRaw - s.kickAvg * 0.85) * 4.5));
    }
    s.kickEnv *= Math.exp(-dt * 6.5);

    // ベース：なめらかに追従
    s.bass += (bassRaw - s.bass) * Math.min(1, dt * 8);

    // 高音：速く上がって、ゆっくり戻る。急な立ち上がりはさらに強く
    const highRise = highRaw - s.highAvg;
    s.highAvg += (highRaw - s.highAvg) * Math.min(1, dt * 1.2);
    const target = smooth(0.06, 0.4, highRaw) * 0.7 + clamp01(highRise * 6);
    s.highEnv = target > s.highEnv
      ? s.highEnv + (target - s.highEnv) * Math.min(1, dt * 18)
      : s.highEnv + (target - s.highEnv) * Math.min(1, dt * 2.5);

    s.level += (levelRaw - s.level) * Math.min(1, dt * 6);

    uniforms.uTime.value += dt;
    uniforms.uKick.value = clamp01(s.kickEnv + smooth(0.55, 0.95, kickRaw) * 0.15);
    uniforms.uBass.value = smooth(0.3, 0.9, s.bass);
    uniforms.uHigh.value = clamp01(s.highEnv);
    uniforms.uLevel.value = smooth(0.1, 0.6, s.level);

    // ゆっくり自転（音が大きいほど少し速く）
    points.rotation.y += dt * (0.08 + uniforms.uLevel.value * 0.12);
    points.rotation.z = Math.sin(uniforms.uTime.value * 0.15) * 0.12;

    renderer.render(scene, camera);
  };

  return {
    start() {
      if (running) return;
      running = true;
      last = 0;
      resize();
      raf = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    dispose() {
      this.stop();
      ro?.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

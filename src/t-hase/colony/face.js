// T.HASE のモデル（thase.glb）の座標で、正面の肌に当たる範囲をなだらかに選ぶ（シェーダー用）
//   トップのコロニーと、ラボのキャラクターで共通
export const FACE_REGION = `
  float faceRegion(vec3 p) {
    float cheeks = 1.0 - smoothstep(0.043, 0.062, abs(p.x));
    float height = smoothstep(0.682, 0.705, p.y) * (1.0 - smoothstep(0.832, 0.850, p.y));
    float front = smoothstep(0.018, 0.059, p.z);
    return cheeks * height * front;
  }
`;


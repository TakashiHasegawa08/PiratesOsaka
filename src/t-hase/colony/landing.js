const IMPACT_MS = 170;
const HOLD_MS = 195;
const RECOVER_MS = 320;
const smooth = (p) => p * p * (3 - 2 * p);

export function landingAmount(elapsed) {
  const recoveryStart = IMPACT_MS + HOLD_MS;
  if (elapsed <= 0 || elapsed >= recoveryStart + RECOVER_MS) return 0;
  if (elapsed < IMPACT_MS) return smooth(elapsed / IMPACT_MS);
  if (elapsed < recoveryStart) return 1;
  return 1 - smooth((elapsed - recoveryStart) / RECOVER_MS);
}

export function bindLandingRig(model) {
  const get = (name) => model.getObjectByName(`THASE_${name}`);
  const hips = get("Hips");
  const spine = get("Spine");
  if (!hips?.isBone || !spine?.isBone) return null;
  const rest = hips.position.clone();
  const legs = ["R", "L"].map((side) => {
    const thigh = get(`Thigh_${side}`);
    const knee = get(`Knee_${side}`);
    const foot = get(`Foot_${side}`);
    return { thigh, knee, foot };
  });
  const arms = ["R", "L"].map((side) => ({
    shoulder: get(`Shoulder_${side}`),
    elbow: get(`Elbow_${side}`),
  }));
  if (legs.some(({ thigh, knee, foot }) => !thigh?.isBone || !knee?.isBone || !foot?.isBone) ||
      arms.some(({ shoulder, elbow }) => !shoulder?.isBone || !elbow?.isBone)) return null;

  const legChains = legs.map(({ thigh, knee, foot }, i) => ({
    thigh, knee, foot,
    side: i === 0 ? -1 : 1,
    thighAxis: knee.position.clone().normalize(),
    shinAxis: foot.position.clone().normalize(),
    thighLengthSq: knee.position.lengthSq(),
    shinLengthSq: foot.position.lengthSq(),
    ankleAtRest: knee.position.clone().add(foot.position),
    ankleAxis: rest.clone(),
    bendAxis: rest.clone(),
    kneeDirection: rest.clone(),
    shinDirection: rest.clone(),
    shinRotation: knee.quaternion.clone(),
  }));

  return (compression) => {
    const drop = 0.104 * compression;
    const back = 0.050 * compression;
    hips.position.set(rest.x, rest.y - drop, rest.z - back);
    spine.rotation.x = 0.30 * compression;

    // 足首を固定し、正面からも屈伸が見えるよう膝を前へ、少し外へ曲げる。
    for (const leg of legChains) {
      const { thigh, knee, foot, ankleAxis, bendAxis, kneeDirection, shinDirection, shinRotation } = leg;
      if (compression === 0) {
        thigh.quaternion.identity();
        knee.quaternion.identity();
        foot.quaternion.identity();
        continue;
      }
      ankleAxis.copy(leg.ankleAtRest);
      ankleAxis.y += drop;
      ankleAxis.z += back;
      const length = ankleAxis.length();
      ankleAxis.divideScalar(length);
      bendAxis.set(leg.side * 0.38 * compression, 0, 1);
      bendAxis.addScaledVector(ankleAxis, -bendAxis.dot(ankleAxis)).normalize();
      const along = (leg.thighLengthSq - leg.shinLengthSq + length ** 2) / (2 * length);
      const bend = Math.sqrt(Math.max(0, leg.thighLengthSq - along ** 2));
      kneeDirection.copy(ankleAxis).multiplyScalar(along).addScaledVector(bendAxis, bend);
      shinDirection.copy(ankleAxis).multiplyScalar(length).sub(kneeDirection).normalize();
      thigh.quaternion.setFromUnitVectors(leg.thighAxis, kneeDirection.normalize());
      shinRotation.setFromUnitVectors(leg.shinAxis, shinDirection);
      knee.quaternion.copy(thigh.quaternion).invert().multiply(shinRotation);
      foot.quaternion.copy(shinRotation).invert();
    }

    arms.forEach(({ shoulder, elbow }, i) => {
      shoulder.rotation.set(-0.31 * compression, 0, (i === 0 ? -0.23 : 0.18) * compression);
      elbow.rotation.x = -0.41 * compression;
    });
    return drop;
  };
}

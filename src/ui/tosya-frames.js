export const expressions = ['curious', 'happy', 'wink', 'surprise', 'sleepy', 'love'];
export const columns = 7,
  angles = 24,
  phases = 3;

// First the six expressions and their transitions, then a full turn of the same model.
export function frameIndex(yaw, from, to, mix) {
  const angle = ((Math.round((yaw * angles) / 360) % angles) + angles) % angles;
  if (angle) return expressions.length * phases + angle;
  if ((from + 1) % expressions.length !== to) return (mix < 0.5 ? from : to) * phases;
  return (from * phases + Math.round(mix * phases)) % (expressions.length * phases);
}

export const expressions = ['curious', 'happy', 'wink', 'surprise', 'sleepy', 'love', 'dizzy'];
export const dizzy = expressions.indexOf('dizzy');
export const columns = 8,
  angles = 20,
  phases = 3;

// The atlas includes the normal cycle, recovery and the two axes of rotation.
export const transitions = expressions.map((_, i) => [i, i >= dizzy - 1 ? 0 : i + 1]);
transitions.push([0, dizzy]);

function step(degrees) {
  return ((Math.round((degrees * angles) / 360) % angles) + angles) % angles;
}

export function frameIndex(yaw, pitch, from, to, mix) {
  const x = step(pitch),
    y = step(yaw);
  if (x || y) {
    const vertical = Math.min(x, angles - x) > Math.min(y, angles - y);
    return transitions.length * phases + (vertical ? angles + x : y);
  }
  if (from === to || mix === 1) return to * phases;
  const index = transitions.findIndex(([a, b]) => a === from && b === to);
  if (index < 0) return (mix < 0.5 ? from : to) * phases;
  const phase = Math.round(mix * phases);
  return phase === phases ? to * phases : index * phases + phase;
}

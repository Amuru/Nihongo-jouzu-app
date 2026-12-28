import * as THREE from '../../server/static/vendor/three.module.min.js';

// Poses are relative to the head. The caller owns timing and rendering.
const poses = {
  //       left lid, right lid, pupil, smile, jaw, round mouth, blush, hearts, dizzy
  curious: [0, 0, 0.71, -1, 0, 0, 0, 0, 0],
  happy: [1, 1, 0.75, 1, 1, 0, 1, 0, 0],
  wink: [0, 1, 0.78, 1, 0, 0, 0.86, 0, 0],
  surprise: [0, 0, 0.47, 0, 0.77, 1, 0.24, 0, 0],
  sleepy: [-1, -1, 0.74, 0.52, 0, 0, 0.35, 0, 0],
  love: [0, 0, 0.78, 1, 0.7, 0, 1, 1, 0],
  dizzy: [0, 0, 0.71, 0.1, 0.72, 0, 1, 0, 1],
};

function surface(x, y) {
  return 0.9 * Math.sqrt(Math.max(0, 1 - (x / 1.08) ** 2 - (y / 0.9) ** 2));
}

// A little domed enamel lens. Draw the iris, pupil and reflections in lens
// coordinates so an eye can close without clipping a separate pupil mesh.
const lens = `
  uniform float side, pupil, blink, hearts, dizzy;
  uniform vec2 look;
  varying vec2 p;
  void main() {
    float r = length(p);
    float closed = abs(blink);
    vec2 eye = vec2(p.x, p.y * (1. - .82 * closed) + blink * (.31 - .51 * p.x * p.x));
    vec3 lash = vec3(.088, .063, .092);
    vec3 iris = mix(vec3(1., .97, .54), vec3(.58, .52, .16), smoothstep(-.7, .95, eye.y));
    iris += .07 * cos(34. * eye.x + 3. * eye.y) * smoothstep(.75, .9, r);
    vec2 offset = look * vec2(.265, -.215) * (1. - hearts);
    vec2 q = eye - vec2(-.12 * side, .11) - offset;
    vec3 ink = mix(vec3(.22, .15, .17), lash, smoothstep(-.9, .28, q.y));
    vec3 color = mix(ink, iris, smoothstep(pupil - .025, pupil, length(q)));
    vec2 h = eye * 1.55;
    h.y -= .8 * sqrt(abs(h.x)) - .36;
    vec3 rose = mix(vec3(1., .36, .49), vec3(.84, .07, .25), smoothstep(-.6, .55, p.y));
    color = mix(color, mix(ink, rose, 1. - smoothstep(.8, .86, length(h))), hearts);
    // Reflections travel less than the pupil on the curved lens.
    vec2 glint = q + .4 * offset;
    float gleam = 1. - smoothstep(.18, .22, length(glint - vec2(-.17 * side, .29)));
    gleam += 1. - smoothstep(.064, .099, length(glint - vec2(.32 * side, -.28)));
    color = mix(color, vec3(1.), gleam);
    color = mix(color, lash, smoothstep(.86, .94, r + .13 * closed));
    vec3 lid = mix(lash, vec3(1., .96, .78), 1. - smoothstep(.76, 1., length((p - vec2(0., .38)) * vec2(1.42, 3.5))));
    color = mix(color, lid, smoothstep(.48, .88, closed));
    if (dizzy > 0.) {
      // Reflect one rounded diagonal into all four arms of the cross.
      vec2 a = abs(p);
      float d = length(a - min(.51, .5 * (a.x + a.y)));
      if (mix(r, d + .735, dizzy) > 1.) discard;
      vec3 mark = mix(vec3(1., .97, .83), lash, smoothstep(.13, .21, d));
      color = mix(color, mark, dizzy);
    }
    gl_FragColor = sRGBTransferEOTF(vec4(color, 1.));
    #include <colorspace_fragment>
  }
`;

export function createFace(head) {
  const ink = new THREE.MeshBasicMaterial({ color: 0x352331 });
  const cream = new THREE.MeshBasicMaterial({ color: 0xfffaf6 });

  // Map a unit disc onto the curved face. Reuse its vertices during transitions.
  function patch(material, rings = 6, slices = 32) {
    const geometry = new THREE.BufferGeometry();
    const points = [0, 0];
    const triangles = [];
    for (let i = 1; i <= rings; i++) {
      const radius = i / rings;
      for (let j = 0; j < slices; j++) {
        const angle = (j * 2 * Math.PI) / slices;
        points.push(radius * Math.cos(angle), radius * Math.sin(angle));
        const start = (i - 1) * slices + 1;
        const a = start + j;
        const b = start + ((j + 1) % slices);
        if (i === 1) triangles.push(0, a, b);
        else triangles.push(a - slices, a, b, a - slices, b, b - slices);
      }
    }
    const positions = new THREE.BufferAttribute(new Float32Array(points.length * 1.5), 3);
    geometry.setAttribute('position', positions);
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(points, 2));
    geometry.setIndex(triangles);
    const mesh = new THREE.Mesh(geometry, material);
    head.add(mesh);
    mesh.frustumCulled = false;
    return (map) => {
      mesh.visible = !!map;
      if (!map) return;
      for (let i = 0; i < positions.count; i++) {
        const u = points[2 * i],
          v = points[2 * i + 1];
        const [x, y, height] = map(u, v, Math.ceil(i / slices) / rings);
        positions.setXYZ(i, x, y, surface(x, y) + height);
      }
      positions.needsUpdate = true;
      return geometry;
    };
  }

  const look = new THREE.Vector2();
  function eye(side) {
    const uniforms = {
      side: { value: side },
      look: { value: look },
      pupil: { value: 0 },
      blink: { value: 0 },
      hearts: { value: 0 },
      dizzy: { value: 0 },
    };
    const lensShape = patch(
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: `varying vec2 p;
        void main(){p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);}`,
        fragmentShader: lens,
      }),
      12,
      48
    );
    return (lid, pupil, round, hearts, dizzy) => {
      // Blink through the change so an iris never shows behind a cross.
      lid = THREE.MathUtils.lerp(lid, lid < 0 ? -1 : 1, 4 * dizzy * (1 - dizzy));
      const closed = Math.abs(lid);
      const dome = 0.083 - 0.063 * Math.max(closed, dizzy);
      uniforms.pupil.value = pupil;
      uniforms.hearts.value = hearts;
      uniforms.dizzy.value = THREE.MathUtils.smoothstep(dizzy, 0.32, 0.66);
      uniforms.blink.value = lid;
      lensShape((u, v, r) => [
        side * 0.445 + u * (0.243 - 0.029 * closed + 0.023 * round),
        0.025 + v * (0.235 - 0.192 * closed + 0.03 * round) + lid * (0.073 - u * u * 0.119),
        0.013 + dome * (1 - r * r),
      ]);
    };
  }

  const left = eye(-1),
    right = eye(1);
  const pink = new THREE.MeshBasicMaterial({
    color: 0xff739a,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
  });
  for (const side of [-1, 1]) {
    const cheek = patch(pink, 10);
    const geometry = cheek((u, v) => [side * 0.491 + 0.2 * u, -0.183 + 0.117 * v, 0.009]);
    const { uv } = geometry.attributes;
    const color = [];
    for (let i = 0; i < uv.count; i++) {
      const r = Math.hypot(uv.getX(i), uv.getY(i));
      color.push(1, 1, 1, (1 - r * r) ** 3);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 4));
    for (let row = -1; row <= 1; row++) {
      const x = side * (0.607 + row * 0.035);
      const y = -0.267 + row * 0.076;
      const path = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x, y, surface(x, y) + 0.009),
        new THREE.Vector3(side * (0.76 + row * 0.04), -0.258 + row * 0.133, 0.635),
        new THREE.Vector3(side * (0.953 + row * 0.071), -0.389 + row * 0.17, 0.427)
      );
      head.add(new THREE.Mesh(new THREE.TubeGeometry(path, 14, 0.012, 6), cream));
    }
  }

  const spot = patch(new THREE.MeshBasicMaterial({ color: 0x302634 }), 3, 64);
  spot((u, v) => {
    const d = 0.078 + 0.009 * Math.sin(5 * Math.atan2(v, u));
    return [-0.217 + d * u, -0.269 + d * v * 0.87, 0.008];
  });

  const nose = patch(new THREE.MeshStandardMaterial({ color: 0xff7091, roughness: 0.33 }), 10);
  const button = nose((u, v, r) => [
    0.112 * u * (1 + 0.46 * v),
    -0.157 + 0.075 * v,
    0.024 + 0.077 * (1 - r * r),
  ]);
  button.computeVertexNormals();
  patch(cream, 3, 20)((u, v) => [-0.038 + u * 0.022, -0.122 + v * 0.01, 0.091]);

  const jaw = patch(ink),
    mouth = patch(new THREE.MeshBasicMaterial({ color: 0x8c1939 }));
  const tongue = patch(new THREE.MeshBasicMaterial({ color: 0xff7991 }));
  const lips = [patch(ink, 6), patch(ink, 6)];
  const philtrum = patch(ink, 4, 16);

  let previous, lastBlink;
  function setFace(from, to, mix, blink = 0) {
    // A completed transition and a static pose share the same geometry.
    if (mix === 1) from = to;
    if (mix === 0) to = from;
    if (from === to) mix = 1;
    const changed = !previous || previous.from !== from || previous.to !== to || previous.mix !== mix;
    if (changed) {
      const pose = from === to ? poses[to] : poses[from].map((v, i) => v + mix * (poses[to][i] - v));
      previous = { from, to, mix, pose };
    }
    const [l, r, pupil, smile, opening, round, blush, hearts, dizzy] = previous.pose;
    blink *= 1 - hearts - dizzy;
    if (!changed && blink === lastBlink) return;
    lastBlink = blink;
    const openLeft = 1 - Math.abs(l);
    const openRight = 1 - Math.abs(r);
    if (changed || openLeft) left(l + blink * openLeft, pupil, round, hearts, dizzy);
    if (changed || openRight) right(r + blink * openRight, pupil, round, hearts, dizzy);
    if (!changed) return;
    pink.opacity = blush;
    const w = 0.08 + 0.04 * opening - 0.022 * round,
      h = 0.141 * opening;
    const center = -0.269 - h;
    // Pinch the top of the mouth into the twin curves of the smile.
    const contour = (u, v) => v - Math.max(0, v) * Math.min(1, 2.7 * Math.abs(u)) * (1 - round) * 0.29;
    jaw(opening > 0.03 && ((u, v) => [w * u * (1 + 0.16 * v), center + h * contour(u, v), 0.012]));
    mouth(
      opening > 0.06 &&
        ((u, v) => [w * 0.89 * u * (1 + 0.16 * v), center + 0.9 * h * contour(u, v), 0.016])
    );
    tongue(
      opening > 0.06 &&
        round < 0.98 &&
        ((u, v, r) => [
          w * 0.68 * u * (1 + 0.19 * v * (1 - dizzy)) + dizzy * (0.068 - 0.036 * v),
          center + h * (-0.45 + v * 0.42 * (1 - round)) + dizzy * (0.05 * v - 0.035),
          0.019 + 0.04 * dizzy * (1 - r * r),
        ])
    );
    philtrum(round < 0.99 && ((u, v) => [0.014 * u * (1 - round), -0.238 + 0.054 * v, 0.022]));
    lips.forEach((lip, i) => {
      lip(
        round < 0.99 &&
          ((u, v) => {
            const t = 0.5 * (u + 1);
            const arch = 0.065 * (smile + 1) * t * (1 - t) * 2;
            return [
              (2 * i - 1) * (t * (0.128 + (0.002 + i * 0.036) * smile) - 0.011) * (1 - round),
              -0.251 - (0.052 - smile * 0.035) * t - arch + 0.018 * v * (2 * i - 1),
              0.024,
            ];
          })
      );
    });
  }
  setFace.look = (x, y) => {
    look.set(x, y).clampScalar(-1, 1);
  };
  setFace('curious', 'curious', 0);
  return setFace;
}

import * as THREE from "three";
import type { Stage } from "./core";
import { paint } from "./paint";

// 一条有宽度的带子：给出中线，自动铺出带面与法线。可以是飘带（正面奶白带缝线，背面深红），也可以是胶片。

export const strand = (s: Stage, length: number, width: number, segments = 640, material?: THREE.Material) => {
  const geo = new THREE.BufferGeometry(), n = segments + 1, pos = new Float32Array(n * 2 * 3), nor = new Float32Array(n * 2 * 3), uv = new Float32Array(n * 2 * 2), idx: number[] = [];
  for (let i = 0; i < n; i++) {
    uv.set([i / segments, 0, i / segments, 1], i * 4);
    if (i < segments) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = material ?? paint(s, {
    thin: "#F7D3C0",
    thick: "#FFF6EC",
    space: "uv",
    span: [length, width],
    scale: 0.11,
    depth: 0.55,
    rough: 0.38,
    side: THREE.DoubleSide,
    color: `float y = vP.y / ${width.toFixed(3)}; float stitch = step(.42, fract(vP.x * 2.1)) * smoothstep(.022, .008, abs(abs(y - .5) - .4));
      vec3 back = mix(vec3(.30, .02, .08), vec3(.62, .06, .15), smoothstep(.2, .8, thickness));
      col = gl_FrontFacing ? mix(col, vec3(.55, .05, .13), stitch) : mix(back, vec3(1., .82, .72), stitch * .8);`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const p = new THREE.Vector3(), q = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), m = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
  /** curve 给中线，twist 给带面绕中线转多少，wide 给宽窄 */
  const shape = (curve: (u: number, out: THREE.Vector3) => void, twist: (u: number) => number, wide: (u: number) => number = () => 1) => {
    for (let i = 0; i < n; i++) {
      const u = i / segments, e = 0.6 / segments;
      curve(u, p);
      curve(Math.min(1, u + e), q);
      curve(Math.max(0, u - e), t);
      t.subVectors(q, t).normalize();
      b.crossVectors(up, t);
      if (b.lengthSq() < 1e-4) b.set(0, 1, 0);
      b.normalize().applyAxisAngle(t, twist(u));
      m.crossVectors(t, b);
      const h = (width / 2) * wide(u);
      pos.set([p.x - b.x * h, p.y - b.y * h, p.z - b.z * h, p.x + b.x * h, p.y + b.y * h, p.z + b.z * h], i * 6);
      nor.set([m.x, m.y, m.z, m.x, m.y, m.z], i * 6);
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  };
  return { mesh, shape };
};

/** 胶片：朱红片基、奶白齿孔，一格一支影片。第 n 格放 cells[n]；uGrow 是已经拉出多少格 */
export const filmStrip = (s: Stage, frames: readonly { map: number; window: readonly [number, number, number, number] }[], maps: readonly THREE.Texture[], o: { height: number; pitch: number; segments?: number }) => {
  const n = frames.length, length = n * o.pitch, m = new THREE.MeshStandardMaterial({ roughness: 0.42, envMap: s.env, envMapIntensity: 0.4, side: THREE.DoubleSide });
  const u: Record<string, THREE.IUniform> = {
    uGH: { value: s.tex("groundH") },
    uGN: { value: s.tex("groundN") },
    uGrow: { value: n },
    uShown: { value: 1 },
    uWin: { value: frames.map((f) => new THREE.Vector4(...f.window)) },
    uPick: { value: frames.map((f) => f.map) },
    ...Object.fromEntries(maps.map((t, i) => [`uMap${i}`, { value: t }])),
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vS;").replace("#include <begin_vertex>", `#include <begin_vertex>\n vS = vec2(uv.x * ${n.toFixed(1)}, uv.y);`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vS; uniform sampler2D uGH, uGN; uniform float uGrow, uShown; uniform vec4 uWin[${n}]; uniform float uPick[${n}]; ${maps.map((_, i) => `uniform sampler2D uMap${i};`).join(" ")}`)
      .replace(
        "#include <map_fragment>",
        `vec2 f = vec2(fract(vS.x), vS.y), g = vec2(vS.x * ${o.pitch.toFixed(3)}, vS.y * ${o.height.toFixed(3)});
        float th = texture2D(uGH, g * vec2(.09, .2)).r, n1 = (texture2D(uGH, g * vec2(.11, .5) + .3).r - .5) * .09, n2 = (texture2D(uGH, g.yx * vec2(.3, .11)).r - .5) * .09;
        if (vS.x > uGrow + n1 * 6. || min(vS.y, 1. - vS.y) * ${o.height.toFixed(3)} < .04 + n1) discard;
        vec3 base = mix(vec3(.56, .045, .03), vec3(.95, .17, .09), smoothstep(.2, .8, th)); vec3 light = vec3(0.); float glass = 0.;
        vec2 e = min(f - vec2(.045, .155), vec2(.955, .845) - f) * vec2(${o.pitch.toFixed(3)}, ${o.height.toFixed(3)}); glass = smoothstep(0., .03, min(e.x + n2, e.y + n1));
        float hx = fract(vS.x * 9.), hy = min(vS.y, 1. - vS.y); float hole = step(.26 + n2, hx) * step(hx, .74 - n2) * step(.045, hy) * step(hy, .112);
        base = mix(base, vec3(1., .82, .66), hole * .92); base *= 1. - .5 * (1. - smoothstep(0., .13, abs(min(e.x, e.y)))) * (1. - glass);
        if (glass > 0.) { int k = int(clamp(floor(vS.x), 0., ${(n - 1).toFixed(1)})); vec4 w = uWin[k]; vec2 q = w.xy + clamp((f - vec2(.045, .155)) / vec2(.91, .69), .003, .997) * w.zw; vec3 c = vec3(0.);
          ${maps.map((_, i) => `if (abs(uPick[k] - ${i.toFixed(1)}) < .5) c = texture2D(uMap${i}, q).rgb;`).join(" ")} light = c * uShown; }
        if (!gl_FrontFacing) { light = vec3(0.); base *= .55; }
        diffuseColor.rgb = base * (1. - glass);`,
      )
      .replace("#include <normal_fragment_maps>", "{ vec3 pn = texture2D(uGN, g * vec2(.09, .2)).xyz * 2. - 1.; normal = normalize(normal + (viewMatrix * vec4(pn.xy * .7 * (1. - glass), 0., 0.)).xyz); }")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = light * glass;");
  };
  m.customProgramCacheKey = () => `film-${n}-${maps.length}-${o.pitch}-${o.height}`;
  return { ...strand(s, length, o.height, o.segments ?? 700, m), u, length };
};

import * as THREE from "three";
import { type Stage } from "./core";
import { paint } from "./paint";

// 一条有宽度的飘带：给出中线，自动铺出带面与法线。正面奶白带缝线，背面深红。

export const strand = (s: Stage, length: number, width: number, segments = 640) => {
  const geo = new THREE.BufferGeometry(), n = segments + 1, pos = new Float32Array(n * 2 * 3), nor = new Float32Array(n * 2 * 3), uv = new Float32Array(n * 2 * 2), idx: number[] = [];
  for (let i = 0; i < n; i++) {
    uv.set([i / segments, 0, i / segments, 1], i * 4);
    if (i < segments) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = paint(s, {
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

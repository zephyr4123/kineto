import * as THREE from "three";
import { C } from "../theme";
import type { Bar, Tile } from "../scenes/world-model";
import { hex } from "./silk";

// 几百张画面与声音横杠的画法：各用一个实例化网格，一次画完。画面按离镜头远近从后往前排，半透明才叠得对。

const MAX = 900;
const GRID = [[8, 7], [24, 23], [6, 5], [6, 6], [8, 8], [1, 1], [1, 1]] as const;
const MARGIN = 0.3; // 投影向外伸出的距离，占画面高度

const VERT = /* glsl */ `
attribute vec3 iPos; attribute vec4 iQuat; attribute vec2 iSize; attribute vec4 iUv; attribute vec4 iA; attribute vec2 iB;
varying vec2 vP; varying vec2 vSize; varying vec4 vUvr; varying vec4 vA; varying vec2 vB;
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
void main(){
  vec2 p = position.xy*(iSize + 2.*${MARGIN}*iSize.y);
  vP = p; vSize = iSize; vUvr = iUv; vA = iA; vB = iB;
  gl_Position = projectionMatrix*viewMatrix*vec4(iPos + rot(iQuat, vec3(p, 0.)), 1.);
}`;
const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D t0, t1, t2, t3, t4, t5, t6;
varying vec2 vP; varying vec2 vSize; varying vec4 vUvr; varying vec4 vA; varying vec2 vB;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  vec2 half_ = vSize*.5;
  float r = vA.w*vSize.y;
  float d = box(vP, half_, r);
  float aa = max(fwidth(d), 1e-4);
  float inside = 1. - smoothstep(-aa, aa*.4, d);
  vec2 l = clamp(vP/vSize + .5, .004, .996);
  // 细节靠猜：整张按色块取样
  if (vB.y > 0.) { vec2 n = vec2(16., 9.)*mix(6., 1., vB.y); l = (floor(l*n) + .5)/n; }
  vec2 uv = vUvr.xy + l*vUvr.zw;
  vec2 dx = dFdx(vP)/vSize*vUvr.zw, dy = dFdy(vP)/vSize*vUvr.zw;
  vec3 c;
  float k = vA.x;
  if (k < .5) c = textureGrad(t0, uv, dx, dy).rgb;
  else if (k < 1.5) c = textureGrad(t1, uv, dx, dy).rgb;
  else if (k < 2.5) c = textureGrad(t2, uv, dx, dy).rgb;
  else if (k < 3.5) c = textureGrad(t3, uv, dx, dy).rgb;
  else if (k < 4.5) c = textureGrad(t4, uv, dx, dy).rgb;
  else if (k < 5.5) c = textureGrad(t5, uv, dx, dy).rgb;
  else c = textureGrad(t6, uv, dx, dy).rgb;
  c = mix(c, vec3(1.), vB.x);
  float ds = box(vP + vec2(0., vSize.y*.07), half_*.97, r);
  float sh = exp(-pow(max(ds, 0.)/(vSize.y*.105), 1.25))*.34*vA.z*(1. - inside);
  float a = max(inside, sh);
  gl_FragColor = vec4(mix(vec3(.10, .09, .09), c, inside/max(a, 1e-4)), a*vA.y);
}`;

const instanced = (attrs: Record<string, number>, vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, max: number) => {
  const base = new THREE.PlaneGeometry(1, 1);
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute("position", base.getAttribute("position"));
  const data = Object.fromEntries(Object.entries(attrs).map(([k, n]) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n);
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(k, a);
    return [k, a];
  }));
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  return { g, data, scene };
};

export const makeTiles = (tex: THREE.Texture[]) => {
  const { g, data, scene } = instanced({ iPos: 3, iQuat: 4, iSize: 2, iUv: 4, iA: 4, iB: 2 }, VERT, FRAG, Object.fromEntries(tex.map((t, i) => [`t${i}`, { value: t }])), MAX);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
  return (r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, tiles: Tile[]) => {
    const list = tiles
      .map((t) => ({ t, d: -v.set(t.x, t.y, t.z).applyMatrix4(cam.matrixWorldInverse).z }))
      .filter((o) => o.d > 0.06)
      .sort((a, b) => b.d - a.d)
      .slice(-MAX);
    list.forEach(({ t }, i) => {
      const [cols, rows] = GRID[t.atlas];
      data.iPos.setXYZ(i, t.x, t.y, t.z);
      q.setFromEuler(e.set(t.rx, t.ry, t.rz));
      data.iQuat.setXYZW(i, q.x, q.y, q.z, q.w);
      const keep = 1 - 2 * (t.crop ?? 0);
      data.iSize.setXY(i, t.w, (t.w * 9 * keep) / 16);
      data.iUv.setXYZW(i, (t.cell % cols) / cols, 1 - (Math.floor(t.cell / cols) + 1 - (t.crop ?? 0)) / rows, 1 / cols, keep / rows);
      data.iA.setXYZW(i, t.atlas, t.alpha, t.shadow, t.round);
      data.iB.setXY(i, t.lift, t.coarse ?? 0);
    });
    Object.values(data).forEach((a) => (a.needsUpdate = true));
    g.instanceCount = list.length;
    r.render(scene, cam);
  };
};

const TONES = ["#5C86E8", "#1F52C4", C.blue].map(hex);
const RED = hex(C.red);

/** 声音横杠与节拍线 */
export const makeBars = () => {
  const { g, data, scene } = instanced(
    { iPos: 3, iS: 3, iC: 4 },
    /* glsl */ `
attribute vec3 iPos; attribute vec3 iS; attribute vec4 iC; varying vec4 vC; varying vec2 vP;
void main(){ vC = iC; vP = position.xy*2.; float c = cos(iS.z), s = sin(iS.z);
  vec3 p = iPos + vec3(position.x*2.*iS.x*c, position.x*2.*iS.x*s, position.y*iS.y);
  gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }`,
    /* glsl */ `
precision highp float; varying vec4 vC; varying vec2 vP;
void main(){ float e = fwidth(vP.x)*1.2; gl_FragColor = vec4(vC.rgb, vC.a*(1. - smoothstep(1. - e, 1., abs(vP.x)))); }`,
    {}, 1600);
  return (r: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, bars: Bar[], beats: { z: number; alpha: number }[], y: number, x: number, angle: number) => {
    let i = 0;
    for (const b of [...beats].reverse()) {
      data.iPos.setXYZ(i, x, y - 0.003, b.z); data.iS.setXYZ(i, 3.1, 0.035, angle); data.iC.setXYZW(i++, ...RED, b.alpha * 0.75);
    }
    for (const tone of [0, 1, 2]) for (let k = bars.length - 1; k >= 0; k--) {
      const b = bars[k];
      if (b.tone !== tone) continue;
      data.iPos.setXYZ(i, b.x, b.y, b.z); data.iS.setXYZ(i, b.half, b.thick, b.angle); data.iC.setXYZW(i++, ...TONES[tone], b.alpha);
    }
    Object.values(data).forEach((a) => (a.needsUpdate = true));
    g.instanceCount = i;
    if (i) r.render(scene, cam);
  };
};

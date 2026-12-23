import { staticFile } from "remotion";
import * as THREE from "three";
import { assets } from "../assets.gen";
import { H, W } from "../theme";
import { Clip } from "./clips";

// 三维画面的公共底座：贴图、影片、画布缓冲与整屏着色器。
// 光照按线性空间算，最后一步才转成屏幕颜色；贴图登记时说明自己是颜色还是数据。

export type Asset = keyof typeof assets;
export type Draw = (b: number, out: THREE.WebGLRenderTarget) => void;
export type SceneDef = {
  id: string;
  from: number;
  to: number;
  images: readonly Asset[];
  /** 哪几拍用到哪支影片，start 是影片从第几秒起放；hold 是开播前先停在第一帧多少拍 */
  clips: readonly { key: Asset; from: number; to: number; start?: number; rate?: number; hold?: number }[];
  /** 第 from 拍起要取另一场的画面，提前载入 */
  peeks?: { id: string; from: number };
  build: (s: Stage) => Draw;
};

const DATA = /(N|H|Map)$/;

export class Stage {
  readonly r: THREE.WebGLRenderer;
  readonly env: THREE.Texture;
  private images = new Map<Asset, THREE.Texture>();
  private clips = new Map<Asset, Clip>();
  private waiting = new Map<string, Promise<void>>();
  private draws = new Map<string, Draw>();
  /** 被另一场取画面时，要比平常多看多宽（1 为原样）；镜头还没走到时四周也有真东西 */
  wide = 1;
  /** 取另一场在同一刻的画面（镜头穿过去时用） */
  peek: (id: string, b: number, wide?: number) => THREE.Texture = () => {
    throw new Error("画面还没有编排");
  };

  constructor(canvas: HTMLCanvasElement, w = W, h = H) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.r.setPixelRatio(1);
    this.r.setSize(w, h, false);
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.r.autoClear = true;
    this.env = studio(this.r);
  }

  tex(key: Asset) {
    const t = this.images.get(key);
    if (!t) throw new Error(`场景没有登记贴图 ${key}`);
    return t;
  }

  clip(key: Asset) {
    let c = this.clips.get(key);
    if (!c) this.clips.set(key, (c = new Clip(assets[key])));
    return c;
  }

  /** 载入一场要用的贴图并搭好场景，重复调用只做一次 */
  ready(def: SceneDef) {
    let p = this.waiting.get(def.id);
    if (!p) {
      p = this.load(def.images).then(() => {
        this.draws.set(def.id, def.build(this));
      });
      this.waiting.set(def.id, p);
    }
    return p;
  }

  draw(id: string): Draw {
    const d = this.draws.get(id);
    if (!d) throw new Error(`场景 ${id} 还没搭好`);
    return d;
  }

  load(keys: readonly Asset[]) {
    return Promise.all(keys.map((k) => this.fetch(k)));
  }

  private async fetch(key: Asset) {
    if (this.images.has(key)) return;
    const img = new Image();
    img.src = staticFile(assets[key]);
    await img.decode();
    if (this.images.has(key)) return;
    const t = new THREE.Texture(img);
    t.colorSpace = DATA.test(key) ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    if (/^ground/.test(key)) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 8;
    t.needsUpdate = true;
    this.images.set(key, t);
  }

  /** 放完的场景收起来：场景与只有它用到的贴图都释放，往回跳时会重新载入 */
  keep(defs: readonly SceneDef[], all: readonly SceneDef[]) {
    const stay = new Set(defs.map((d) => d.id)), used = new Set(defs.flatMap((d) => d.images));
    for (const d of all) {
      if (stay.has(d.id) || !this.draws.has(d.id)) continue;
      this.draws.delete(d.id);
      this.waiting.delete(d.id);
      for (const k of d.images) {
        if (used.has(k)) continue;
        this.images.get(k)?.dispose();
        this.images.delete(k);
      }
    }
  }

  /** 在画好的画面上再叠一层，不受前面的遮挡影响（名牌用） */
  overlay(out: THREE.WebGLRenderTarget, scene: THREE.Scene, camera: THREE.Camera) {
    this.r.autoClear = false;
    this.r.setRenderTarget(out);
    this.r.clearDepth();
    this.r.render(scene, camera);
    this.r.autoClear = true;
  }

  dispose() {
    this.r.dispose();
  }
}

/** 柔光棚：给颜料一点湿润的反光 */
const studio = (r: THREE.WebGLRenderer) => {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0.32, 0.27, 0.27);
  const lamp = (x: number, y: number, z: number, w: number, h: number, k: THREE.ColorRepresentation, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  lamp(-5, 6, 4, 5, 3, "#FFF4EA", 5);
  lamp(6, 3, 3, 2, 6, "#CFEBFA", 2.6);
  lamp(0, -6, 3, 8, 2, "#FFB9A0", 0.9);
  const g = new THREE.PMREMGenerator(r);
  const t = g.fromScene(s, 0.03).texture;
  g.dispose();
  return t;
};

export const target = (samples = 0, w = W, h = H) =>
  new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: samples > 0 });

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

/** 整屏着色器。片元里可用 v（0–1）与 aspect */
export const pass = (fragment: string, uniforms: Record<string, THREE.IUniform>, blending: THREE.Blending = THREE.NoBlending) => {
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `varying vec2 v; const float aspect = ${(W / H).toFixed(6)};\n${fragment}`,
    depthTest: false,
    depthWrite: false,
    blending,
  });
  if (blending === THREE.CustomBlending) {
    mat.blendSrc = THREE.OneFactor;
    mat.blendDst = THREE.OneFactor;
  }
  const scene = new THREE.Scene(), mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return {
    u: uniforms,
    run: (r: THREE.WebGLRenderer, out: THREE.WebGLRenderTarget | null, clear = true) => {
      r.setRenderTarget(out);
      const keep = r.autoClear;
      r.autoClear = clear;
      r.render(scene, quadCam);
      r.autoClear = keep;
    },
  };
};

/** 冲印：同一帧画几份叠成一张，再转成屏幕颜色 */
export const darkroom = (w = W, h = H) => {
  const raw = target(4, w, h), sum = target(0, w, h);
  const add = pass("uniform sampler2D t; uniform float k; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb * k, 1.); }", { t: { value: raw.texture }, k: { value: 1 } }, THREE.CustomBlending);
  const out = pass(
    `uniform sampler2D t; uniform float seed;
     float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
     void main(){ vec3 c = max(texture2D(t, v).rgb, 0.);
       c = mix(c, c * c * (3. - 2. * min(c, 1.)), .12);
       c = mix(12.92 * c, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
       gl_FragColor = vec4(c + (h(gl_FragCoord.xy) - .5) / 110., 1.); }`,
    { t: { value: sum.texture }, seed: { value: 0 } },
  );
  return (r: THREE.WebGLRenderer, n: number, seed: number, draw: (i: number, raw: THREE.WebGLRenderTarget) => void) => {
    r.setRenderTarget(sum);
    r.setClearColor(0x000000, 1);
    r.clear();
    add.u.k.value = 1 / n;
    for (let i = 0; i < n; i++) {
      draw(i, raw);
      add.run(r, sum, false);
    }
    out.u.seed.value = seed;
    out.run(r, null);
  };
};

export const lin = (hex: string) => new THREE.Color(hex);
/** 伪随机：同一个编号永远同一个值 */
export const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

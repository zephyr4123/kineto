import React from "react";
import * as THREE from "three";
import { assets } from "../assets.gen";
import { BEAT_S, FPS, C } from "../theme";
import { fullscreen, GL, type Setup } from "./gl";

// 绸面背景：把影片「慢扫」成的一张图当作布料，折出褶皱，在纸色上缓缓流过。
// 慢扫图的横轴是时间，所以画面里一直在流的就是影片本身的时间；四支影片四种颜色，换段就换一匹。

export type SilkLook = {
  /** 两匹之间的过渡：0 全是 a，1 全是 b */
  blend: number;
  /** 布的浓度：0 只剩纸，1 是影片原色 */
  ink: number;
  /** 布的中线高度（0 底 1 顶）、半宽、倾角 */
  y: number;
  half: number;
  tilt: number;
  /** 流过的距离，随时间增加 */
  flow: number;
  /** 底色 */
  paper: readonly [number, number, number];
};

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D a, b;
uniform float blend, ink, y, half_, tilt, flow;
uniform vec3 paper;

float fold(vec2 p){
  return sin(p.x*1.7 + p.y*2.3 + flow*.55)*.50
       + sin(p.x*3.1 - p.y*4.1 - flow*.38 + 1.3)*.26
       + sin(p.x*6.3 + p.y*3.0 + flow*.71 + 4.0)*.11
       + sin(p.x*.8  - p.y*7.5 + flow*.23 + 2.1)*.13;
}
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }

void main(){
  vec2 p = (vUv - .5)*vec2(1.7778, 1.);
  float c = cos(tilt), s = sin(tilt);
  vec2 q = vec2(c*p.x + s*p.y, -s*p.x + c*p.y);
  float f = fold(q);
  float e = .012;
  float fx = (fold(q + vec2(e,0.)) - f)/e, fy = (fold(q + vec2(0.,e)) - f)/e;
  // 布面坐标：横向是影片的时间，纵向是画面的上下；褶皱把两者一起推开
  float v = (q.y - (y - .5) - .10*sin(q.x*1.5 + flow*.3))/half_ + f*.34;
  vec2 st = vec2(q.x*.20 + flow*.045 + f*.055, v*.5 + .5);
  vec3 ca = mix(textureLod(a, st, 3.2).rgb, textureLod(a, st, .6).rgb, .55);
  vec3 cb = mix(textureLod(b, st, 3.2).rgb, textureLod(b, st, .6).rgb, .55);
  vec3 cloth = mix(ca, cb, blend);
  // 慢扫把颜色摊薄了，补回饱和度
  float g = dot(cloth, vec3(.299,.587,.114));
  cloth = clamp(g + (cloth - g)*1.55, 0., 1.);
  // 一盏左上方的大面光，褶皱朝光的一侧提亮、背光的一侧压暗
  vec3 n = normalize(vec3(-fx*.30, -fy*.30, 1.));
  float l = dot(n, normalize(vec3(-.45, .65, .75)));
  float sheen = pow(max(dot(n, normalize(vec3(-.25, .38, 1.))), 0.), 26.);
  cloth = cloth*(.52 + .62*l) + sheen*.16;
  // 布的上下沿是软的，向两侧化进纸里
  float m = smoothstep(1.25, .18, abs(v)) ;
  // 纸本身也有明暗，左上亮右下沉
  vec3 base = paper*(1.015 - .06*(vUv.x*.55 + (1. - vUv.y)*.6));
  vec3 col = mix(base, cloth, m*ink);
  // 布在纸上投一点影
  float under = smoothstep(1.9, .6, abs(v + .28)) * (1. - m);
  col *= 1. - under*.10*min(1., ink*2.);
  col += (rnd(gl_FragCoord.xy + flow) - .5)*.014;
  gl_FragColor = vec4(col, 1.);
}`;

export const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
export const PAPER = hex(C.paper);

export const makeSilk = (a: THREE.Texture, b: THREE.Texture) => {
  const { scene, mat } = fullscreen(FRAG, {
    a: { value: a }, b: { value: b }, blend: { value: 0 }, ink: { value: 0.4 }, y: { value: 0.5 }, half_: { value: 0.3 },
    tilt: { value: 0 }, flow: { value: 0 }, paper: { value: new THREE.Vector3(...PAPER) },
  });
  const cam = new THREE.Camera();
  return {
    mat,
    render: (r: THREE.WebGLRenderer, look: SilkLook) => {
      const u = mat.uniforms;
      u.blend.value = look.blend; u.ink.value = look.ink; u.y.value = look.y; u.half_.value = look.half;
      u.tilt.value = look.tilt; u.flow.value = look.flow; u.paper.value.set(...look.paper);
      r.render(scene, cam);
    },
  };
};

const TEX = { bf: assets.slitBf, zj: assets.slitZj, dy: assets.slitDy, br: assets.slitBr } as const;
export type Reel = keyof typeof TEX;

/** DOM 场景用的整幅绸面。look 按「拍」给参数，须是模块级函数 */
const cache = new Map<string, { textures: Record<"a" | "b", string>; setup: Setup<"a" | "b"> }>();
export const Silk: React.FC<{ a: Reel; b?: Reel; look: (b: number) => SilkLook; from: number }> = ({ a, b = a, look, from }) => {
  const key = `${a}-${b}-${from}`;
  if (!cache.has(key)) {
    cache.set(key, {
      textures: { a: TEX[a], b: TEX[b] },
      setup: (r, t) => {
        const silk = makeSilk(t.a, t.b);
        return (frame) => silk.render(r, look(from + frame / FPS / BEAT_S));
      },
    });
  }
  const c = cache.get(key)!;
  return <GL textures={c.textures} setup={c.setup} />;
};

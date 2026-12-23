import * as THREE from "three";
import { C } from "../theme";
import { lin, type Stage } from "./core";

// 颜料：所有实体共用的一种材质。底子是标准光照，颜色与法线由厚涂的起伏图推出，
// 所以同一把光扫过，底、字、边都有同样的笔触。

export type PaintOptions = {
  /** 薄处与厚处的颜色 */
  thin: string;
  thick: string;
  /** 起伏图铺多大：每个单位长度占图的多少 */
  scale?: number;
  depth?: number;
  rough?: number;
  /** 起伏取世界坐标（大底）还是物体自己的坐标（跟着物体走） */
  space?: "world" | "local" | "uv";
  /** space 为 uv 时，一张片折合多长、多宽 */
  span?: [number, number];
  /** 另行决定颜色的着色器片段：给 col 赋值，可用 vP（坐标）、thickness、uniform */
  color?: string;
  head?: string;
  uniforms?: Record<string, THREE.IUniform>;
  side?: THREE.Side;
  envMapIntensity?: number;
  /** 笔触的细长程度：默认 2.2 是横向长笔，越接近 1 越圆厚 */
  slender?: number;
};

export const paint = (s: Stage, o: PaintOptions) => {
  const m = new THREE.MeshStandardMaterial({ roughness: o.rough ?? 0.5, metalness: 0, envMap: s.env, envMapIntensity: o.envMapIntensity ?? 0.55, side: o.side ?? THREE.FrontSide });
  const u: Record<string, THREE.IUniform> = {
    uGH: { value: s.tex("groundH") },
    uGN: { value: s.tex("groundN") },
    uThin: { value: lin(o.thin) },
    uThick: { value: lin(o.thick) },
    uPS: { value: o.scale ?? 0.09 },
    uPD: { value: o.depth ?? 0.9 },
    uShift: { value: new THREE.Vector2(0.5, 0.5) },
    ...o.uniforms,
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vP; varying vec3 vAxis;")
      .replace("#include <project_vertex>", `#include <project_vertex>\n${o.space === "uv" ? `vP = vec3(uv * vec2(${o.span![0].toFixed(3)}, ${o.span![1].toFixed(3)}), 0.); vAxis = vec3(0., 0., 1.);` : o.space === "world" ? "vP = (modelMatrix * vec4(transformed, 1.)).xyz; vAxis = abs(normalize(mat3(modelMatrix) * objectNormal));" : "vP = transformed; vAxis = abs(objectNormal);"}`);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vP; varying vec3 vAxis;
        uniform sampler2D uGH, uGN; uniform vec3 uThin, uThick; uniform float uPS, uPD; uniform vec2 uShift;
        ${o.head ?? ""}
        vec2 paintUV(){ vec2 q = vAxis.z > .6 ? vP.xy : (vAxis.x > vAxis.y ? vP.zy : vP.xz); return q * uPS * vec2(1., ${(o.slender ?? 2.2).toFixed(2)}) + uShift; }`,
      )
      .replace(
        "#include <map_fragment>",
        `vec2 pUV = paintUV(); float thickness = texture2D(uGH, pUV).r;
        vec3 col = mix(uThin, uThick, smoothstep(.22, .8, thickness));
        ${o.color ?? ""}
        diffuseColor.rgb = col;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `vec3 pn = texture2D(uGN, pUV).xyz * 2. - 1.; pn.xy *= uPD;
        vec3 ax = vAxis.z > .6 ? vec3(pn.xy, 0.) : (vAxis.x > vAxis.y ? vec3(0., pn.y, pn.x) : vec3(pn.x, 0., pn.y));
        normal = normalize(normal + (viewMatrix * vec4(ax, 0.)).xyz);`,
      );
  };
  m.customProgramCacheKey = () => JSON.stringify([o.space, o.span, o.color, o.head, o.slender]);
  return Object.assign(m, { u });
};

/** 两色大底：若干条斜边把朱红与水蓝切开，边沿被笔触啃出毛茬。
 *  uCut：每条边 (法线角, 位移, 是否启用, 毛茬宽)；uTap：从一点漾开的换色圆 (x, y, 半径, 启用)；uOnly：只露出这个圆以内的底 */
export const ground = (s: Stage, o: { width?: number; height?: number; scale?: number; depth?: number } = {}) => {
  const uniforms = {
    uA0: { value: lin(C.redDeep) },
    uA1: { value: lin(C.red) },
    uB0: { value: lin(C.blueDeep) },
    uB1: { value: lin(C.blue) },
    uCut: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] },
    uTap: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) },
    uOnly: { value: new THREE.Vector4(0, 0, 0, 0) },
    uDim: { value: 1.16 },
    uRing: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) },
  };
  const m = paint(s, {
    thin: C.redDeep,
    thick: C.red,
    space: "world",
    scale: o.scale ?? 0.05,
    depth: o.depth ?? 0.85,
    rough: 0.46,
    uniforms,
    head: `uniform vec3 uA0, uA1, uB0, uB1; uniform vec4 uCut[2]; uniform vec4 uTap[3]; uniform vec4 uOnly; uniform float uDim; uniform vec4 uRing[6];`,
    color: `
      float bris = texture2D(uGH, pUV * vec2(.9, 3.1) + .37).r - .5;
      if (uOnly.w > .5 && uOnly.z - length(vP.xy - uOnly.xy) + bris * min(1.6, uOnly.z * .5) < 0.) discard;
      float side = 0.;
      for (int i = 0; i < 2; i++) { vec4 c = uCut[i]; if (c.z > .5) { float d = dot(vP.xy, vec2(cos(c.x), sin(c.x))) - c.y; side = mix(side, 1. - side, smoothstep(-.03, .03, d + bris * c.w)); } }
      for (int i = 0; i < 3; i++) { vec4 c = uTap[i]; if (c.w > .5) { float d = c.z - length(vP.xy - c.xy); side = mix(side, 1. - side, smoothstep(-.03, .03, d + bris * min(1.6, c.z * .5))); } }
      float t = smoothstep(.2, .82, thickness);
      col = mix(mix(uA0, uA1, t), mix(uB0, uB1, t), side) * uDim;
      for (int i = 0; i < 6; i++) { vec4 c = uRing[i]; if (c.w > .001) { float d = length((vP.xy - c.xy) * vec2(1., 1.12)) - c.z + bris * .9; col *= 1. + c.w * (exp(-d * d * 1.6) - .8 * exp(-(d + 1.5) * (d + 1.5) * 1.2)); } }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(o.width ?? 90, o.height ?? 50), m);
  mesh.receiveShadow = true;
  return { mesh, u: uniforms, shift: m.u.uShift.value as THREE.Vector2 };
};

/** 一笔颜料：垫在小字底下，从左往右抹出来（uGrow 0→1），边沿带毛茬 */
export const swatch = (s: Stage, w: number, h: number, thin = "#3C0E21", thick = "#5E1734") => {
  const m = paint(s, {
    thin,
    thick,
    space: "uv",
    span: [w, h],
    scale: 0.12,
    depth: 0.7,
    uniforms: { uGrow: { value: 0 } },
    head: "uniform float uGrow;",
    color: `float n = texture2D(uGH, vP.xy * vec2(.05, .5) + .2).r - .5, n2 = texture2D(uGH, vP.xy * vec2(.4, .06) + .6).r - .5;
      // 毛边与生长的参差都按牌高算，小牌的字才不会压在边上
      float len = vP.x - uGrow * ${(w + h * 1.2).toFixed(3)} + ${(h * 0.3).toFixed(3)}, e = min(min(vP.y, ${h.toFixed(3)} - vP.y) + n2 * ${(h * 0.2).toFixed(3)}, vP.x + n * ${(h * 0.6).toFixed(3)});
      if (e < .02 || len + n * ${(h * 1.2).toFixed(3)} > 0. || vP.x > ${(w - h * 0.2).toFixed(3)} + n * ${(h * 0.6).toFixed(3)}) discard;`,
  });
  m.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.receiveShadow = true;
  return Object.assign(mesh, { grow: (k: number) => ((m.u.uGrow.value = k), (mesh.visible = k > 0.001)) });
};

/** 一把带影子的主光加两侧补光。span 是影子覆盖的半宽 */
export const lights = (scene: THREE.Scene, o: { span?: number; key?: number; fill?: number; from?: [number, number, number] } = {}) => {
  const key = new THREE.DirectionalLight("#FFF6EC", o.key ?? 2.35), span = o.span ?? 14;
  key.position.set(...(o.from ?? [-7, 9, 12]));
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 70 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0022;
  key.shadow.normalBias = 0.07;
  const fill = new THREE.HemisphereLight("#FFF1E8", "#F6B7A6", o.fill ?? 1.5);
  scene.add(key, key.target, fill);
  return { key, fill };
};

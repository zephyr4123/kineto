import * as THREE from "three";
import { LIVING_HEAD } from "./cards";
import { lin, type Stage } from "./core";

// 海报：一幅画印成单色（朱红或水蓝），字母是取景窗，窗里才是画的本色；触点一碰，里外互换。

const TONES = { red: ["#7E1518", "#F05A40", "#FFE6D8"], blue: ["#123F6B", "#4FAFDB", "#EFFAFF"] } as const;
export type Tone = keyof typeof TONES;
export type Picture = { a: THREE.Texture; b: THREE.Texture; map: THREE.Texture; n?: THREE.Texture };
export type PosterMaterial = THREE.MeshStandardMaterial & { u: Record<string, THREE.IUniform> };

/** crop 把 uv 换成画面坐标（左下角与宽高）；window 为 true 的是字母，颜色与海报相反。
 *  hole：画里树环围住的那块透出下一场 */
export const posterMaterial = (s: Stage, k: Picture, o: { tone: Tone; crop: [number, number, number, number]; window?: boolean; hole?: boolean }): PosterMaterial => {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.5, envMap: s.env, envMapIntensity: 0.3 });
  const [deep, mid, light] = TONES[o.tone].map(lin);
  const u: Record<string, THREE.IUniform> = {
    uTa: { value: k.a }, uTb: { value: k.b }, uTm: { value: k.map }, uTn: { value: k.n ?? s.tex("groundN") }, uGH: { value: s.tex("groundH") },
    uLife: { value: 0 }, uTouch: { value: new THREE.Vector2(0.5, 0.5) }, uReach: { value: -0.2 }, uCrop: { value: new THREE.Vector4(...o.crop) },
    uDeep: { value: deep }, uMid: { value: mid }, uLight: { value: light },
    /** 原本是单色 0 还是本色 1；uSwap 是互换的圆推到多远 */
    uBase: { value: o.window ? 1 : 0 }, uSwap: { value: -0.2 }, uNext: { value: null }, uOpen: { value: 0 },
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vQ; uniform vec4 uCrop;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vQ = uCrop.xy + uv * uCrop.zw;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vQ; uniform sampler2D uGH, uTn, uNext; uniform vec3 uDeep, uMid, uLight; uniform float uBase, uSwap, uOpen;\n${LIVING_HEAD.replace("ORDER", "r").replace(" uniform vec4 uBox;", "")}`)
      .replace(
        "#include <map_fragment>",
        `vec3 L = living(vQ); float g = sqrt(dot(L, vec3(.3, .55, .15))); g = smoothstep(.42, .97, g);
         vec3 mono = g < .5 ? mix(uDeep, uMid, g * 2.) : mix(uMid, uLight, g * 2. - 1.);
         float rim = uSwap - length((vQ - uTouch) * vec2(1.5, 1.)) + (texture2D(uGH, vQ * vec2(1.4, 3.6)).r - .5) * .2;
         float sw = smoothstep(-.012, .012, rim), full = mix(uBase, 1. - uBase, sw);
         vec3 P = mix(mono, L * 1.06, full); P += vec3(1., .9, .82) * exp(-rim * rim * 900.) * .5 * step(-.1, uSwap) * step(uSwap, 1.9);
         float hole = 0.;
         ${o.hole ? "{ vec3 hm = texture2D(uTm, vQ).rgb; hole = smoothstep(.3, .55, hm.r) * smoothstep(.45, .75, hm.b) * (1. - smoothstep(.2, .45, hm.g)) * uOpen; }" : ""}
         diffuseColor.rgb = P * .5 * (1. - hole);`,
      )
      .replace("#include <normal_fragment_maps>", "{ vec3 pn = texture2D(uTn, vQ).xyz * 2. - 1.; normal = normalize(normal + (viewMatrix * vec4(pn.xy * .5, 0., 0.)).xyz); }")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = P * .5;")
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>\n ${o.hole ? "gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(uNext, gl_FragCoord.xy / vec2(1920., 1080.)).rgb, hole);" : ""}`);
  };
  m.customProgramCacheKey = () => `poster-${o.hole ? 1 : 0}`;
  return Object.assign(m, { u });
};

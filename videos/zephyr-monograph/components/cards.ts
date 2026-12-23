import * as THREE from "three";
import { type Stage } from "./core";

// 画与影片的载体：抠出来的画中人物、带厚度的画板。

export type Cutout = THREE.Mesh & { u: { uFlap: THREE.IUniform<number>; uMask: THREE.IUniform<THREE.Vector4>; uHinge: THREE.IUniform<THREE.Vector4>; uWave: THREE.IUniform<number> } };

/** uMask：(圆心 x, y, 半径, 1 只留圈内 / −1 只留圈外)。
 *  抠图立牌。flap 让翅膀绕铰线扇动：hinge = (铰点 u, v, 朝向 ±1, 幅度) */
export const cutout = (s: Stage, map: THREE.Texture, height: number, o: { hinge?: [number, number, number, number]; sway?: number } = {}): Cutout => {
  const img = map.image as HTMLImageElement, w = (height * img.width) / img.height;
  const m = new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.02, roughness: 0.55, envMap: s.env, envMapIntensity: 0.35, side: THREE.DoubleSide });
  const u = { uFlap: { value: 0 }, uMask: { value: new THREE.Vector4(0, 0, 0, 0) }, uHinge: { value: new THREE.Vector4(...(o.hinge ?? [0.5, 0.5, 0, 0])) }, uWave: { value: 0 }, uSway: { value: o.sway ?? 0.015 }, uGN: { value: s.tex("groundN") }, uSize: { value: new THREE.Vector2(w, height) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; uniform float uFlap, uWave, uSway; uniform vec4 uHinge; uniform vec2 uSize;").replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      { float d = max(0., (uv.x - uHinge.x) * uHinge.z); float k = smoothstep(.0, .5, d) * smoothstep(uHinge.y - .34, uHinge.y + .05, uv.y);
        float a = uFlap * uHinge.w * k; float len = d * uSize.x;
        transformed.z += sin(a) * len; transformed.x -= (1. - cos(a)) * len * uHinge.z; transformed.y += sin(a) * len * .28;
        transformed.z += sin(uv.x * 7. + uv.y * 3. + uWave) * uSway * uSize.y; }`,
    );
    sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uGN; uniform vec2 uSize; uniform vec4 uMask; varying vec3 vW;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n if (uMask.w != 0.) { float d = length((vW.xy - uMask.xy) * vec2(1., 1.7)) - uMask.z + (texture2D(uGN, vW.xy * .07).x - .5) * 1.6; if (d * uMask.w > 0.) discard; }")
      .replace("#include <normal_fragment_maps>", "{ vec3 pn = texture2D(uGN, vMapUv * uSize * .11).xyz * 2. - 1.; normal = normalize(normal + (viewMatrix * vec4(pn.xy * .55, 0., 0.)).xyz); }");
  };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, height, 40, 24), m) as unknown as Cutout;
  mesh.castShadow = true;
  mesh.u = u;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  return mesh;
};

/** 画布：一张带笔触毛边的影片，灯光只轻轻带过，画面颜色照原样 */
export type Panel = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> & { u: Record<string, THREE.IUniform> };
export const panel = (s: Stage, map: THREE.Texture, w: number, h: number, o: { rag?: number; bend?: boolean; lit?: number; crop?: [number, number, number, number]; geometry?: THREE.BufferGeometry; shadow?: boolean } = {}): Panel => {
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 1 - (o.lit ?? 0.35), color: new THREE.Color(1, 1, 1).multiplyScalar(o.lit ?? 0.35), roughness: 0.7, envMapIntensity: 0, transparent: true, side: THREE.DoubleSide });
  const u: Record<string, THREE.IUniform> = {
    uGH: { value: s.tex("groundH") },
    uSize: { value: new THREE.Vector2(w, h) },
    uRag: { value: o.rag ?? 0.09 },
    uSeed: { value: (w * 3.7 + h * 1.9) % 1 },
    uCrop: { value: new THREE.Vector4(...(o.crop ?? [0, 0, 1, 1])) },
    uGrow: { value: 1 },
    uCurl: { value: 0 },
    uWave: { value: 0 },
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vCard; uniform vec4 uCrop; uniform vec2 uSize; uniform float uCurl, uWave;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvCard = uv; vMapUv = uCrop.xy + uv * uCrop.zw; vEmissiveMapUv = vMapUv;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.z += uCurl * (uv.x - .5) * (uv.x - .5) * uSize.x * 2. + uWave * sin(uv.x * 5. + uWave * 9.) * (1. - uv.y) * .4;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vCard; uniform sampler2D uGH; uniform vec2 uSize; uniform float uRag, uSeed, uGrow;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        { vec2 q = vCard * uSize; float n = texture2D(uGH, q * vec2(.16, .5) + uSeed).r - .5, n2 = texture2D(uGH, q.yx * vec2(.16, .5) + uSeed + .4).r - .5;
          float ex = min(q.x, uSize.x - q.x) + n * uRag * 2.4 - uRag * .5, ey = min(q.y, uSize.y - q.y) + n2 * uRag * 1.6 - uRag * .35;
          float g = (uGrow * 1.25 - .12) * uSize.x - q.x + n * .9;
          float a = smoothstep(0., .03, min(ex, ey)); if (uRag <= 0.) a = 1.; if (uGrow < 1.) a *= smoothstep(0., .1, g);
          diffuseColor.a *= a; if (diffuseColor.a < .02) discard; }`,
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n if (!gl_FrontFacing) { totalEmissiveRadiance = vec3(1., .9, .83) * .35; diffuseColor.rgb = vec3(1., .9, .83) * .4; }");
  };
  const mesh = new THREE.Mesh(o.geometry ?? new THREE.PlaneGeometry(w, h, o.bend ? 24 : 1, o.bend ? 8 : 1), m) as unknown as Panel;
  mesh.castShadow = o.shadow ?? true;
  mesh.u = u;
  return mesh;
};

import * as THREE from "three";
import type { Art, Quad } from "../data/art";
import type { Stage } from "./core";

// 画作：整幅或抠出的一层。画里的屏幕涂纯黑，按明暗把真实影片填进去，压在屏幕前的手与边框因此自然挡在前面。
// 影片一律保持自己的比例铺满屏幕，多出来的裁掉，不拉伸也不压扁。
// 亮处当作颜料厚处，光扫过时有起伏。

export type Pane = {
  quad: Quad;
  map: THREE.Texture;
  /** 取影片画面的哪一块：左、下、宽、高。比例与屏幕不同时，再居中裁成屏幕的比例 */
  window?: readonly [number, number, number, number];
};

export type ArtOptions = {
  /** 画的位置数据：抠图给出它在原画里的范围 */
  meta?: Art;
  panes?: readonly Pane[];
  /** 会变的画：变化后的画面与次序图 */
  into?: { map: THREE.Texture; order: THREE.Texture };
  lit?: number;
  relief?: number;
  /** 随 uWave 摆动的幅度 */
  sway?: number;
  cast?: boolean;
  /** 画布毛边有多宽（单位长度），0 为齐边 */
  rag?: number;
  geometry?: THREE.BufferGeometry;
  /** 取样前先挪动 q（水面晃动用） */
  warp?: string;
  /** 附加的着色器：可改 P（画面颜色）与 shot（屏幕画面），q 是整幅画里的位置 */
  head?: string;
  color?: string;
  uniforms?: Record<string, THREE.IUniform>;
};

export type ArtMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> & {
  u: Record<string, THREE.IUniform> & { uOn: { value: number[] }; uLife: { value: number }; uWave: { value: number }; uFade: { value: number }; uTint: { value: THREE.Color } };
};

/** 从画中四角到 0–1 方格的投影 */
export const project = (quad: Quad) => {
  const [a, b, c, d] = [quad[3], quad[2], quad[1], quad[0]].map(([x, y]) => [x, 1 - y] as const);
  const sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], x1 = b[0] - c[0], y1 = b[1] - c[1], x2 = d[0] - c[0], y2 = d[1] - c[1];
  const den = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / den, h = (x1 * sy - sx * y1) / den;
  return new THREE.Matrix3().set(b[0] - a[0] + g * b[0], d[0] - a[0] + h * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + h * d[1], a[1], g, h, 1).invert();
};

/** 屏幕在画里实际的宽高比；画的尺寸以像素计 */
const ratio = (quad: Quad, [w, h]: readonly [number, number]) => {
  const side = (i: number, j: number) => Math.hypot((quad[i][0] - quad[j][0]) * w, (quad[i][1] - quad[j][1]) * h);
  return (side(0, 1) + side(3, 2)) / (side(0, 3) + side(1, 2));
};

const MAX = 14;

export const art = (s: Stage, map: THREE.Texture, height: number, o: ArtOptions = {}): ArtMesh => {
  const img = map.image as HTMLImageElement, box = o.meta?.box ?? [0, 0, 1, 1], width = (height * img.width) / img.height, panes = o.panes ?? [];
  if (panes.length > MAX) throw new Error(`一幅画最多 ${MAX} 块屏幕`);
  const m = new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.02, roughness: 0.62, envMap: s.env, envMapIntensity: 0.18, side: THREE.DoubleSide });
  const u: Record<string, THREE.IUniform> = {
    uBox: { value: new THREE.Vector4(box[0], 1 - box[3], box[2] - box[0], box[3] - box[1]) },
    uTexel: { value: new THREE.Vector2(1.6 / img.width, 1.6 / img.height) },
    uLit: { value: o.lit ?? 0.5 },
    uRelief: { value: o.relief ?? 1.1 },
    uOn: { value: Array.from({ length: MAX }, () => 1) },
    uLife: { value: 0 },
    uWave: { value: 0 },
    uSway: { value: (o.sway ?? 0) * height },
    uFade: { value: 1 },
    uTint: { value: new THREE.Color(1, 1, 1) },
    uGH: { value: s.tex("groundH") },
    ...(o.into ? { uInto: { value: o.into.map }, uOrder: { value: o.into.order } } : {}),
    ...o.uniforms,
  };
  // 同一支影片只占一个贴图位
  const shots = [...new Set(panes.map((p) => p.map))], pick = panes.map((p) => shots.indexOf(p.map));
  shots.forEach((t, i) => (u[`uShot${i}`] = { value: t }));
  panes.forEach((p, i) => {
    u[`uQuad${i}`] = { value: project(p.quad) };
    u[`uWin${i}`] = { value: new THREE.Vector4() };
  });
  const shapes = panes.map((p) => ratio(p.quad, o.meta?.size ?? [img.width, img.height]));
  /** 影片的尺寸要等第一帧解出来才知道，因此每次画之前算一遍 */
  const fit = () =>
    panes.forEach((p, i) => {
      const [x, y, w, h] = p.window ?? [0, 0, 1, 1], film = p.map.image as { width: number; height: number }, k = (film.width * w) / (film.height * h) / shapes[i], kw = Math.min(1, 1 / k), kh = Math.min(1, k);
      (u[`uWin${i}`].value as THREE.Vector4).set(x + (w * (1 - kw)) / 2, y + (h * (1 - kh)) / 2, w * kw, h * kh);
    });
  const body = `
    vec2 q = uBox.xy + vMapUv * uBox.zw; ${o.warp ?? ""} vec3 P = ${o.warp ? "texture2D(map, (q - uBox.xy) / uBox.zw).rgb" : "diffuseColor.rgb"}, shot = vec3(0.); float screen = 0.;
    ${o.into ? "{ float ord = texture2D(uOrder, q).r; P = mix(P, texture2D(uInto, vMapUv).rgb, smoothstep(ord, ord + .06, uLife * 1.07)); }" : ""}
    float ink = lumaOf(P);
    ${panes.map((_, i) => `{ vec3 h = uQuad${i} * vec3(q, 1.); vec2 w = h.xy / h.z; if (h.z > 0. && w.x > -.02 && w.x < 1.02 && w.y > -.02 && w.y < 1.02) { screen = smoothstep(.26, .1, ink); shot = texture2D(uShot${pick[i]}, uWin${i}.xy + clamp(w, .002, .998) * uWin${i}.zw).rgb * screen * uOn[${i}]; } }`).join("\n")}
    ${o.color ?? ""}
    ${o.rag ? `{ vec2 z = vMapUv * vec2(${width.toFixed(3)}, ${height.toFixed(3)}); float e1 = texture2D(uGH, z * vec2(.03, .16)).r - .5, e2 = texture2D(uGH, z.yx * vec2(.03, .16) + .4).r - .5; if (min(min(z.x, ${width.toFixed(3)} - z.x) + e1 * ${(o.rag * 2).toFixed(3)}, min(z.y, ${height.toFixed(3)} - z.y) + e2 * ${(o.rag * 2).toFixed(3)}) < ${(o.rag * 0.6).toFixed(3)}) discard; }` : ""}
    P *= uTint; diffuseColor.rgb = P * uLit; diffuseColor.a *= uFade;`;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uWave, uSway;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n { float k = uSway * smoothstep(0., .8, uv.y); transformed.z += sin(uv.x * 6. + uv.y * 3.5 + uWave) * k; transformed.x += sin(uv.y * 2.6 + uWave * .8) * k * .6; }");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec4 uBox; uniform vec2 uTexel; uniform float uLit, uRelief, uLife, uWave, uFade; uniform float uOn[${MAX}]; uniform vec3 uTint; uniform sampler2D uGH;
        ${o.into ? "uniform sampler2D uInto, uOrder;" : ""}
        ${panes.map((_, i) => `uniform mat3 uQuad${i}; uniform vec4 uWin${i};`).join(" ")}
        ${shots.map((_, i) => `uniform sampler2D uShot${i};`).join(" ")}
        float lumaOf(vec3 c){ return dot(pow(max(c, 0.), vec3(.4545)), vec3(.299, .587, .114)); }
        ${o.head ?? ""}`,
      )
      .replace("#include <map_fragment>", `#include <map_fragment>\n${body}`)
      .replace(
        "#include <normal_fragment_maps>",
        `{ float gx = lumaOf(texture2D(map, vMapUv + vec2(uTexel.x, 0.)).rgb) - lumaOf(texture2D(map, vMapUv - vec2(uTexel.x, 0.)).rgb), gy = lumaOf(texture2D(map, vMapUv + vec2(0., uTexel.y)).rgb) - lumaOf(texture2D(map, vMapUv - vec2(0., uTexel.y)).rgb);
          normal = normalize(normal + (viewMatrix * vec4(clamp(vec2(-gx, -gy) * uRelief * 3., -.5, .5) * (1. - screen), 0., 0.)).xyz); }`,
      )
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = P * (1. - uLit) + shot * uTint;");
  };
  m.customProgramCacheKey = () => ["art", pick.join(), !!o.into, o.rag ? [o.rag, width, height] : 0, o.head, o.warp, o.color].join("|");
  const mesh = new THREE.Mesh(o.geometry ?? new THREE.PlaneGeometry(width, height, o.sway ? 24 : 1, o.sway ? 24 : 1), m) as unknown as ArtMesh;
  if (panes.length) mesh.onBeforeRender = fit;
  mesh.castShadow = o.cast ?? true;
  mesh.receiveShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  mesh.u = u as ArtMesh["u"];
  return mesh;
};

/** 从同一幅画里拆出的一层：几何体的原点仍是整幅画的中心，几层叠在一起就严丝合缝。full 是整幅画的高 */
export const layer = (s: Stage, map: THREE.Texture, full: number, o: ArtOptions & { meta: Art }) => {
  const [x0, y0, x1, y1] = o.meta.box ?? [0, 0, 1, 1], w = (full * o.meta.size[0]) / o.meta.size[1], h = (y1 - y0) * full, n = o.sway ? 24 : 1;
  const geometry = new THREE.PlaneGeometry((x1 - x0) * w, h, n, n);
  geometry.translate(((x0 + x1) / 2 - 0.5) * w, (0.5 - (y0 + y1) / 2) * full, 0);
  return art(s, map, h, { ...o, geometry });
};

/** 画中一点在这幅画自己坐标里的位置（原点为画心） */
export const spot = (meta: { size: readonly [number, number] }, full: number, x: number, y: number) => new THREE.Vector3(((x - 0.5) * full * meta.size[0]) / meta.size[1], (0.5 - y) * full, 0);

/** 十六片合成的那支影片里，第 n 支所在的一格 */
export const cell = (n: number, inset = 0.004): [number, number, number, number] => [(n % 4) / 4 + inset, 1 - (Math.floor(n / 4) + 1) / 4 + inset, 0.25 - inset * 2, 0.25 - inset * 2];

import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { lin, type SceneDef } from "../components/core";
import { makeDab } from "../components/dab";
import { lights } from "../components/paint";
import { at, B, clamp01, ease, hit, mix, track } from "../theme";

// 第 0–16 拍：引子。满屏是未干的朱红厚颜料，触点一笔一笔把它推开，底下的画露出来；
// 笔越来越快，第 15 拍一大笔扫净全幅，正好撞上落拍。

const PW = 24, PH = 16;
/** 每一笔：起拍、用时、起点与终点（画面比例，y 向下）、半宽、弯度 */
const STROKES = [
  [1, 2.5, 0.14, 0.09, 0.43, 0.2, 1.2, 0.5],
  [4, 1.5, 0.43, 0.33, 0.04, 0.26, 1.35, -0.6],
  [6, 1.4, 0.57, 0.11, 0.96, 0.2, 1.45, 0.6],
  [8, 0.85, 0.96, 0.34, 0.58, 0.33, 1.4, 0.5],
  [9, 0.8, 0.03, 0.47, 0.33, 0.42, 1.45, 0.5],
  [10, 0.8, 0.66, 0.41, 0.98, 0.5, 1.45, 0.4],
  [11, 0.8, 0.36, 0.59, 0.02, 0.64, 1.5, 0.4],
  [12, 0.46, 0.62, 0.62, 1, 0.67, 1.6, -0.4],
  [12.5, 0.46, 0.98, 0.04, 0.5, 0.03, 1.4, 0.2],
  [13, 0.46, 0.44, 0.05, 0.02, 0.04, 1.4, 0.2],
  [13.5, 0.46, 0.4, 0.52, 0.6, 0.18, 1.7, 0.4],
  [14, 0.46, 0.3, 0.8, 1, 0.82, 1.9, 0.4],
  [14.5, 0.46, 0.53, 0.3, 0.5, 0.86, 1.8, -0.5],
  [15, 0.98, -0.42, 0.5, 1.12, 0.5, 9, 0],
] as const;
const X = (u: number) => (u - 0.5) * PW, Y = (v: number) => (0.5 - v) * PH;

export const paintScene: SceneDef = {
  id: "paint",
  from: B.paint - 1,
  to: B.horses,
  images: ["groundH", "groundN", "horsesA", "horsesN"],
  clips: [],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30), n = STROKES.length;
    lights(scene, { span: 12, key: 2.4, fill: 1.5 });
    const u = {
      uPic: { value: s.tex("horsesA") },
      uPN: { value: s.tex("horsesN") },
      uGH: { value: s.tex("groundH") },
      uGN: { value: s.tex("groundN") },
      uS: { value: STROKES.map(([, , x0, y0, x1, y1]) => new THREE.Vector4(X(x0), Y(y0), X(x1), Y(y1))) },
      uQ: { value: STROKES.map(([, , , , , , w, bend], i) => new THREE.Vector4(w, 0, bend, (i * 0.37) % 1)) },
      uSun: { value: new THREE.Vector3() },
      uEye: { value: new THREE.Vector3() },
      uDab: { value: new THREE.Vector4() },
      uWave: { value: new THREE.Vector4() },
      uA: { value: lin("#C5301F") },
      uB: { value: lin("#FF6E50") },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: "varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }",
      fragmentShader: `
        varying vec3 vW; uniform sampler2D uPic, uPN, uGH, uGN; uniform vec4 uS[${n}], uQ[${n}], uDab, uWave; uniform vec3 uSun, uEye, uA, uB;
        // 返回：x 剩下的颜料厚度，y 堆起来的边
        vec2 layer(vec2 p){
          float c = 1., r = 0.;
          for (int i = 0; i < ${n}; i++) {
            float w = uQ[i].x, k = uQ[i].y; if (k <= 0.) continue;
            vec2 a = uS[i].xy, e = uS[i].zw - a; float L = length(e); vec2 t = e / L, q = p - a; float along = dot(q, t), f = clamp(along / L, 0., 1.);
            float across = dot(q, vec2(-t.y, t.x)) - uQ[i].z * 4. * f * (1. - f), head = k * L;
            if (along < -w - 1. || along > head + w * 1.6 + 1. || abs(across) > w + 1.2) continue;
            float br = textureLod(uGH, vec2(along * .016, across * .3) + uQ[i].w, 0.).r;
            // 两端参差：每一绺鬃毛起落的位置不同
            float fray = (textureLod(uGH, vec2(across * .55 / max(1., w * .3), .13) + uQ[i].w * 1.7, 0.).r - .5) * min(w, 2.) * (k < .999 ? .7 : 1.7);
            float d = length(vec2(max(0., max(-along - fray * .5, along - head - fray)), across)) - w * (1. + (br - .5) * .3);
            float inside = 1. - smoothstep(-.16, .0, d);
            c = mix(c, min(c, smoothstep(.6, .86, br) * .3), inside);
            r *= 1. - inside;
            float ridge = (d - .1) / .17; r += exp(-ridge * ridge) * (.25 + .55 * br);
            if (k < .999) { vec2 h = vec2(along - head - w * .75, across * .72) / (w * .55); r += exp(-dot(h, h)) * .75 * (.6 + .8 * br); }
          }
          return vec2(c, r);
        }
        // 只算笔划与波纹的大起伏；颜料自身的细纹直接取法线图，放大看才没有台阶
        float tall(vec2 p, out vec2 l){ l = layer(p); float dw = length(p - uWave.xy) - uWave.z;
          return l.x * (.75 + uWave.w * exp(-dw * dw * 5.)) + l.y; }
        void main(){
          vec2 p = vW.xy, l, z; float e = .018;
          float h = tall(p, l), hx = tall(p + vec2(e, 0.), z), hy = tall(p + vec2(0., e), z);
          vec2 uvp = p / vec2(${PW}., ${PH}.) + .5;
          float tx = texture2D(uGH, p * vec2(.062, .125) + .31).r, body = l.x * (.25 + 1.05 * tx) + l.y;
          float thick = smoothstep(.03, .3, body);
          vec3 pn = texture2D(uPN, uvp).xyz * 2. - 1., gn = texture2D(uGN, p * .11).xyz * 2. - 1.;
          vec2 grain = (texture2D(uGN, p * vec2(.062, .125) + .31).xy * 2. - 1.) * 1.5 + (texture2D(uGN, p * vec2(.17, .33) + .7).xy * 2. - 1.) * .55;
          vec3 nr = normalize(vec3(-(hx - h) / e * .62 + grain.x, -(hy - h) / e * .62 + grain.y, 1.)), np = normalize(vec3(pn.xy * .55 + gn.xy * .3, 1.)), nn = normalize(mix(np, nr, thick));
          vec3 pic = texture2D(uPic, uvp).rgb, red = mix(uA, uB, smoothstep(.12, 1.1, body));
          vec3 col = mix(pic, red, thick);
          vec3 view = normalize(uEye - vW), hv = normalize(uSun + view);
          float df = max(dot(nn, uSun), 0.), sp = pow(max(dot(nn, hv), 0.), mix(26., 70., thick)) * mix(.07, .5, thick);
          float rim = pow(max(dot(reflect(-view, nn), normalize(vec3(.75, -.2, .5))), 0.), 9.) * .16 * thick;
          float sd = length((p - uDab.xy - vec2(.16, -.2) * uDab.w) / uDab.z), shadow = 1. - .5 * (1. - smoothstep(.75, 1.5, sd));
          vec3 lit = col * (.56 + .98 * df) * shadow + vec3(1., .95, .9) * sp * shadow + vec3(.62, .85, 1.) * rim;
          gl_FragColor = vec4(lit, 1.);
        }`,
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(PW * 1.6, PH * 1.6), mat));
    const dab = makeDab(s, 0.6);
    scene.add(dab);

    /** 某一笔走到 k 时，笔头在哪 */
    const headOf = (i: number, k: number): [number, number] => {
      const [, , x0, y0, x1, y1, , bend] = STROKES[i], ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, L = Math.hypot(ex, ey), o = bend * 4 * k * (1 - k);
      return [ax + ex * k - (ey / L) * o, ay + ey * k + (ex / L) * o];
    };
    const going = (b: number, i: number) => at(b, STROKES[i][0], STROKES[i][1], i === 0 ? ease.soft : i === n - 1 ? ease.inOut : ease.soft);

    return (b, out) => {
      STROKES.forEach((_, i) => (u.uQ.value[i].y = b < STROKES[i][0] ? 0 : Math.max(0.0005, going(b, i))));
      const cur = Math.max(0, STROKES.filter((q) => b >= q[0]).length - 1), k = going(b, cur), next = Math.min(n - 1, cur + 1), done = STROKES[cur][0] + STROKES[cur][1];
      // 笔头：画完一笔抬起来，移到下一笔的起点再按下
      const [hx, hy] = headOf(cur, k), [nx, ny] = headOf(next, 0), fly = cur === n - 1 || b < 1 ? 0 : at(b, done, Math.max(0.04, STROKES[next][0] - done), ease.inOut);
      const intro = at(b, -0.2, 0.95, ease.in), lift = b < 1 ? 1 - intro : Math.sin(fly * Math.PI), x = mix(hx, nx, fly), y = mix(hy, ny, fly), wide = cur === n - 1 ? 1.9 : 1;
      dab.set(x + (b < 1 ? (1 - intro) * 2 : 0), y + (b < 1 ? (1 - intro) * 2.4 : 0), 0.35 + lift * 1.7, { press: 1 - Math.min(1, lift * 1.6), since: b - 0.75, size: wide });
      u.uDab.value.set(x, y, 0.72 * wide, 1 + lift * 3);
      u.uWave.value.set(headOf(0, 0)[0], headOf(0, 0)[1], Math.max(0, b - 0.72) * 3.2, 0.9 * Math.exp(-Math.max(0, b - 0.72) * 1.1) * (b > 0.72 ? 1 : 0));
      const sweep = -0.6 + b * 0.16;
      u.uSun.value.set(Math.cos(sweep + 2.2) * 0.95, Math.sin(sweep + 2.2) * 0.75, 0.62).normalize();

      // 镜头：从贴近颜料的微距，跟着笔退到整幅
      const cx = track(b, [[0, X(0.26)], [1.2, X(0.27)], [3.6, X(0.35)], [5.6, X(0.25)], [7.4, X(0.72)], [9, X(0.56), ease.inOut], [12, X(0.5)], [16, 0]]);
      const cy = track(b, [[0, Y(0.15)], [3.6, Y(0.18)], [5.6, Y(0.25)], [7.4, Y(0.22)], [9, Y(0.34), ease.inOut], [12, Y(0.45)], [16, Y(0.47)]]);
      const view = track(b, [[0, 4.6], [1.4, 5.4], [3.7, 6.2, ease.line], [5.6, 7.4], [7.4, 7.6], [9.2, 9.8, ease.inOut], [12, 12.4], [15, 13, ease.line], [16, 12.2, ease.in]]);
      const beatHit = b >= 8 ? hit(b >= 12 ? (b * 2) % 1 : b % 1, 0, 0.16) * 0.12 : 0, dist = (view - beatHit) / 2 / Math.tan(Math.PI / 12), lean = 1 - clamp01(b / 11);
      const px = cx + lean * 1.4 * Math.sin(b * 0.5 - 0.6), py = cy - lean * dist * 0.34;
      cam.set([px, py, Math.sqrt(Math.max(1, dist * dist - (py - cy) ** 2))], [cx, cy, 0], lean * -0.07, 30);
      u.uEye.value.copy(cam.c.position);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};

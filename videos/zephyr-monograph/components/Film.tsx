import React, { useLayoutEffect, useRef } from "react";
import { getRemotionEnvironment, useCurrentFrame, useDelayRender } from "remotion";
import * as THREE from "three";
import { BEAT_S, H, toBeat, W } from "../theme";
import { SCENES } from "../scenes";
import { type Asset, pass, Stage, target } from "./core";

// 全片一块画布：每一帧先取齐用到的影片画面，再把快门打开的那一小段时间拆成几份各画一次、叠成一帧，
// 快动作因此有真实的拖影，边缘也更平滑。

/** 快门开多久（帧）与分几份；预览时只画一份 */
const SHUTTER = 0.55;
const SLICES = getRemotionEnvironment().isRendering ? 14 : 1;

class Projector {
  private stage: Stage;
  private raw = target(4);
  private side = target(4);
  private sum = target(0);
  private queue: Promise<void> = Promise.resolve();
  latest = 0;
  private add = pass("uniform sampler2D t; uniform float k; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb * k, 1.); }", { t: { value: null }, k: { value: 1 } }, THREE.CustomBlending);
  private out = pass(
    `uniform sampler2D t; uniform float seed;
     float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
     void main(){ vec3 c = max(texture2D(t, v).rgb, 0.);
       c = mix(c, c * c * (3. - 2. * min(c, 1.)), .12);
       c = mix(12.92 * c, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
       gl_FragColor = vec4(c + (h(gl_FragCoord.xy) - .5) / 110., 1.); }`,
    { t: { value: null }, seed: { value: 0 } },
  );

  constructor(canvas: HTMLCanvasElement) {
    this.stage = new Stage(canvas);
    this.stage.peek = (id, b, wide = 1) => {
      this.stage.wide = wide;
      this.stage.draw(id)(b, this.side);
      this.stage.wide = 1;
      return this.side.texture;
    };
  }

  private active(frame: number) {
    const b0 = toBeat(frame), b1 = toBeat(frame + 1), cur = SCENES.filter((s) => b1 >= s.from && b0 < s.to);
    return SCENES.filter((s) => cur.includes(s) || cur.some((c) => c.peeks?.id === s.id && b1 >= c.peeks.from));
  }

  private compose(b: number) {
    const cur = SCENES.find((x) => b < x.to) ?? SCENES[SCENES.length - 1];
    this.stage.draw(cur.id)(b, this.raw);
  }

  private async paint(frame: number) {
    const now = toBeat(frame), defs = this.active(frame);
    // 前后两拍里会用到的都留着，免得换场处来回载入
    this.stage.keep(SCENES.filter((s) => defs.includes(s) || (now > s.from - 2 && now < s.to + 2)), SCENES);
    // 交接处两场可能同时用到一支影片：先合并，同一支只取一个时刻
    const want = new Map<Asset, number>();
    for (const c of defs.flatMap((d) => d.clips)) if (now >= c.from - (c.hold ?? 0.2) && now < c.to + 0.2) want.set(c.key, (c.start ?? 0) + Math.max(0, now - c.from) * BEAT_S * (c.rate ?? 1));
    await Promise.all([
      ...defs.map((d) => this.stage.ready(d)),
      ...[...want].map(([key, t]) => this.stage.clip(key).seek(t)),
    ]);
    if (!getRemotionEnvironment().isRendering && this.latest !== frame) return;
    const r = this.stage.r;
    r.setRenderTarget(this.sum);
    r.setClearColor(0x000000, 1);
    r.clear();
    for (let i = 0; i < SLICES; i++) {
      this.compose(toBeat(frame + ((i + 0.5) / SLICES - 0.5) * (SLICES > 1 ? SHUTTER : 0)));
      this.add.u.t.value = this.raw.texture;
      this.add.u.k.value = 1 / SLICES;
      this.add.run(r, this.sum, false);
    }
    this.out.u.t.value = this.sum.texture;
    this.out.u.seed.value = (frame % 61) * 0.37;
    this.out.run(r, null);
  }

  show(frame: number) {
    this.latest = frame;
    const next = this.queue.then(() => this.paint(frame));
    this.queue = next.catch(() => undefined);
    return next;
  }

  dispose() {
    void this.queue.then(() => this.stage.dispose());
  }
}

/** from：从全片第几帧放起（单独预览一场时用） */
export const Film: React.FC<{ from?: number }> = ({ from = 0 }) => {
  const frame = useCurrentFrame() + from, canvas = useRef<HTMLCanvasElement>(null), projector = useRef<Projector | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();

  useLayoutEffect(() => {
    const p = new Projector(canvas.current!);
    projector.current = p;
    return () => {
      p.dispose();
      projector.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const handle = delayRender(`画第 ${frame} 帧`, { timeoutInMilliseconds: 120_000 });
    let done = false;
    const finish = () => {
      if (!done) continueRender(handle);
      done = true;
    };
    projector.current!.show(frame).then(finish, (e) => cancelRender(e));
    return finish;
  }, [frame, delayRender, continueRender, cancelRender]);

  return <canvas ref={canvas} width={W} height={H} style={{ width: W, height: H, display: "block" }} />;
};


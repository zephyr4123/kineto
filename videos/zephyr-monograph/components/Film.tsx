import React, { useLayoutEffect, useRef } from "react";
import { getRemotionEnvironment, useCurrentFrame, useDelayRender } from "remotion";
import * as THREE from "three";
import { BEAT_S, H, toBeat, W } from "../theme";
import { SCENES, TRANSITIONS } from "../scenes";
import { pass, Stage, target } from "./core";

// 全片一块画布：每一帧先取齐用到的影片画面，再把快门打开的那一小段时间拆成几份各画一次、叠成一帧，
// 快动作因此有真实的拖影，边缘也更平滑。

/** 快门开多久（帧）与分几份；预览时只画一份 */
const SHUTTER = 0.55;
const SLICES = getRemotionEnvironment().isRendering ? 14 : 1;

class Projector {
  private stage: Stage;
  private raw = target(4);
  private a = target(4);
  private b = target(4);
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
    this.stage.peek = (id, b) => {
      this.stage.draw(id)(b, this.side);
      return this.side.texture;
    };
  }

  private active(frame: number) {
    const b0 = toBeat(frame), b1 = toBeat(frame + 1), t = TRANSITIONS.find((x) => b1 >= x.from && b0 < x.to);
    const cur = SCENES.filter((s) => b1 >= s.from && b0 < s.to);
    return SCENES.filter((s) => cur.includes(s) || t?.scenes.includes(s.id) || cur.some((c) => c.peeks?.id === s.id && b1 >= c.peeks.from));
  }

  private compose(b: number) {
    const s = this.stage, t = TRANSITIONS.find((x) => b >= x.from && b < x.to);
    if (t) {
      s.draw(t.scenes[0])(b, this.a);
      s.draw(t.scenes[1])(b, this.b);
      t.mix(s, b, this.a.texture, this.b.texture, this.raw);
      return;
    }
    const cur = SCENES.find((x) => b >= x.from && b < x.to) ?? SCENES[SCENES.length - 1];
    s.draw(cur.id)(b, this.raw);
  }

  private async paint(frame: number) {
    const now = toBeat(frame), defs = this.active(frame);
    await Promise.all([
      ...defs.map((d) => this.stage.ready(d)),
      ...defs.flatMap((d) => d.clips.filter((c) => now >= c.from - (c.hold ?? 0.2) && now < c.to + 0.2).map((c) => this.stage.clip(c.key).seek((c.start ?? 0) + Math.max(0, now - c.from) * BEAT_S * (c.rate ?? 1)))),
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


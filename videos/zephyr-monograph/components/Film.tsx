import React, { useLayoutEffect, useRef } from "react";
import { getRemotionEnvironment, useCurrentFrame, useDelayRender } from "remotion";
import type * as THREE from "three";
import { BEAT_S, H, toBeat, W } from "../theme";
import { SCENES } from "../scenes";
import { type Asset, darkroom, Stage, target } from "./core";

// 全片一块画布：每一帧先取齐用到的影片画面，再把快门打开的那一小段时间拆成几份各画一次、叠成一帧，
// 快动作因此有真实的拖影，边缘也更平滑。

/** 快门开多久（帧）与分几份；预览时只画一份 */
const SHUTTER = 0.55;
const SLICES = getRemotionEnvironment().isRendering ? 14 : 1;

class Projector {
  private stage: Stage;
  private side = target(4);
  private print = darkroom();
  private queue: Promise<void> = Promise.resolve();
  latest = 0;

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

  private compose(b: number, out: THREE.WebGLRenderTarget) {
    const cur = SCENES.find((x) => b < x.to) ?? SCENES[SCENES.length - 1];
    this.stage.draw(cur.id)(b, out);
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
    this.print(this.stage.r, SLICES, (frame % 61) * 0.37, (i, raw) => this.compose(toBeat(frame + ((i + 0.5) / SLICES - 0.5) * (SLICES > 1 ? SHUTTER : 0)), raw));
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


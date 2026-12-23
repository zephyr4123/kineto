import { ALL_FORMATS, CanvasSink, Input, UrlSource } from "mediabunny";
import { staticFile } from "remotion";
import * as THREE from "three";

// 影片当贴图用：按时刻取出那一帧，解码完才画，逐帧渲染时画面与帧号一一对应。

export class Clip {
  readonly texture: THREE.CanvasTexture;
  private sink: Promise<CanvasSink>;
  private last = -1;
  private length = 0;

  constructor(src: string) {
    this.texture = new THREE.CanvasTexture(document.createElement("canvas"));
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.sink = (async () => {
      const input = new Input({ source: new UrlSource(staticFile(src)), formats: ALL_FORMATS });
      const track = await input.getPrimaryVideoTrack();
      if (!track) throw new Error(`影片没有画面：${src}`);
      this.length = await track.computeDuration();
      return new CanvasSink(track, { poolSize: 3 });
    })();
  }

  async seek(seconds: number) {
    const sink = await this.sink;
    // 循环播放；末尾留一帧余量，免得取到片尾之外
    const span = this.length - 0.05, t = ((seconds % span) + span) % span;
    if (Math.abs(t - this.last) < 1e-4) return;
    const got = await sink.getCanvas(t);
    if (!got) throw new Error(`影片在 ${t.toFixed(2)} 秒处没有画面`);
    this.last = t;
    const canvas = got.canvas as HTMLCanvasElement;
    const old = this.texture.image as HTMLCanvasElement;
    if (old.width !== canvas.width || old.height !== canvas.height) this.texture.dispose();
    this.texture.image = canvas;
    this.texture.needsUpdate = true;
  }
}

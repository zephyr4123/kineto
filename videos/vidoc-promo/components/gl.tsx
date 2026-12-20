import React, { useLayoutEffect, useRef, useState } from "react";
import { staticFile, useCurrentFrame, useDelayRender } from "remotion";
import * as THREE from "three";
import { H, W } from "../theme";

// 三维画布：自己驱动 three，每一帧在 layout effect 里同步画完，截图时画面一定是这一帧的。
// 颜色不做线性转换，贴图是什么颜色画出来就是什么颜色，和 DOM 里的图片一致。

THREE.ColorManagement.enabled = false;

export type Draw = (frame: number) => void;
export type Setup<K extends string> = (renderer: THREE.WebGLRenderer, tex: Record<K, THREE.Texture>) => Draw;

const load = async (src: string) => {
  const img = new Image();
  img.src = staticFile(src);
  await img.decode();
  const t = new THREE.Texture(img);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = THREE.MirroredRepeatWrapping;
  t.wrapT = THREE.MirroredRepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

/** textures 与 setup 须是模块级常量：只在挂载时用一次 */
export const GL = <K extends string>({ textures, setup, style }: { textures: Record<K, string>; setup: Setup<K>; style?: React.CSSProperties }) => {
  const frame = useCurrentFrame();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [draw, setDraw] = useState<{ run: Draw } | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();

  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const handle = delayRender("三维画布加载贴图");
    const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 0);
    let alive = true;
    const keys = Object.keys(textures) as K[];
    Promise.all(keys.map((k) => load(textures[k])))
      .then((ts) => {
        if (!alive) return;
        const run = setup(renderer, Object.fromEntries(keys.map((k, i) => [k, ts[i]])) as Record<K, THREE.Texture>);
        setDraw({ run });
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
    return () => {
      alive = false;
      renderer.dispose();
    };
  }, [textures, setup, delayRender, continueRender, cancelRender]);

  useLayoutEffect(() => {
    draw?.run(frame);
  }, [draw, frame]);

  return <canvas ref={canvas} width={W} height={H} style={{ position: "absolute", inset: 0, width: W, height: H, ...style }} />;
};

/** 铺满画面的一张片，顶点直接给裁剪空间坐标 */
export const fullscreen = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => {
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return { scene, mat };
};

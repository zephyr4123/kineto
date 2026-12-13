// 真实渲染（会起 Chrome headless shell，约 10 秒）：验证渲染全链路与「视频之间互相隔离」。
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { lstatSync, readdirSync } from "node:fs";
import { chmod, mkdtemp, readFile, rm, stat, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import { makeRepo } from "../testing/fixture.ts";
import { ingestAsset } from "../assets/assets.ts";
import { createVideo, linkAsset } from "../catalog/catalog.ts";
import { loadConfig } from "../config.ts";
import { KinetoError } from "../errors.ts";
import { LocalStorage } from "../storage/local.ts";
import { S3Storage } from "../storage/s3.ts";
import { FakeTransport } from "../testing/fake-s3.ts";
import { readRenders } from "./records.ts";
import { renderVideo } from "./render.ts";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// 用 Remotion 自带的 ffprobe 数 GIF 的帧
const gifFrames = (file: string) =>
  Number(
    execFileSync(path.join(REPO, "node_modules/.bin/remotion"), [
      "ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", file,
    ], { encoding: "utf8" }).trim(),
  );

const TINY = `import { AbsoluteFill, Composition, Still, useCurrentFrame } from "remotion";

const Red: React.FC = () => <AbsoluteFill style={{ backgroundColor: "red" }} />;
// 色彩丰富、每帧都在变的画面：GIF 编码时任何一帧被丢掉都数得出来
const Rainbow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: \`linear-gradient(\${f * 3}deg, hsl(\${f * 7}, 80%, 40%), hsl(\${f * 7 + 160}, 70%, 70%))\` }}>
      {Array.from({ length: 300 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 37 + f * 5) % 640, top: (i * 53) % 360, width: 18, height: 18, background: \`hsl(\${(i * 29 + f * 11) % 360}, 90%, \${30 + (i % 5) * 10}%)\` }} />
      ))}
    </AbsoluteFill>
  );
};

export const Compositions: React.FC = () => (
  <>
    <Composition id="demo" component={Red} durationInFrames={10} fps={30} width={320} height={180} />
    <Still id="demo-cover" component={Red} width={640} height={360} />
    <Composition id="demo-fast" component={Red} durationInFrames={4} fps={60} width={160} height={90} />
    <Composition id="demo-long" component={Rainbow} durationInFrames={160} fps={20} width={640} height={360} />
  </>
);
`;

test("render 只打包目标视频：另一条视频模块加载即抛错、还缺素材，也不影响这一条", async () => {
  const fx = await makeRepo();
  try {
    await symlink(path.join(REPO, "node_modules"), path.join(fx.root, "node_modules"));
    await createVideo(fx.paths, { id: "demo", title: "Demo" });
    await writeFile(path.join(fx.root, "videos/demo/compositions.tsx"), TINY);
    await createVideo(fx.paths, { id: "broken", title: "Broken" });
    await writeFile(path.join(fx.root, "videos/broken/compositions.tsx"), 'throw new Error("boom");\nexport const Compositions = () => null;\n');
    await linkAsset(fx.paths, "broken", "ghost", "sha256:" + "0".repeat(64));

    const store = new LocalStorage(path.join(fx.root, ".kineto/store"));
    const { config } = await loadConfig(fx.paths, {});
    const { record, file } = await renderVideo(fx.paths, store, config, { id: "demo" });

    assert.equal(record.composition, "demo");
    assert.deepEqual([record.width, record.height, record.durationInFrames], [320, 180, 10]);
    assert.ok((await stat(file)).size > 0);
    assert.equal(record.bytes, (await stat(file)).size);
    // 成片直接放在 out/<视频 id>/，文件名就是 composition id
    assert.equal(file, path.join(fx.root, "out/demo/demo.mp4"));
    assert.deepEqual((await readRenders(fx.paths, "demo")).map((r) => r.sha256), [record.sha256]);

    // <Still> 出图片：默认 png，同样入库留痕
    const still = await renderVideo(fx.paths, store, config, { id: "demo", composition: "demo-cover" });
    assert.equal(still.record.codec, "png");
    assert.deepEqual([still.record.width, still.record.height, still.record.durationInFrames], [640, 360, 1]);
    assert.match(still.record.storage.key, /^renders\/demo\/demo-cover-[0-9a-f]{12}\.png$/);
    assert.deepEqual((await readFile(still.file)).subarray(1, 4).toString(), "PNG");
    assert.equal((await readRenders(fx.paths, "demo")).length, 2);
    // 图片格式只给 <Still>，视频编码只给视频，用反了直接报错而不是悄悄出个怪文件
    await assert.rejects(renderVideo(fx.paths, store, config, { id: "demo", composition: "demo-cover", codec: "h264" }), {
      code: "INVALID_ARGUMENT",
    });
    await assert.rejects(renderVideo(fx.paths, store, config, { id: "demo", codec: "png" }), { code: "INVALID_ARGUMENT" });

    // GIF 隔帧取：60fps 的 GIF 浏览器会放成慢动作，有效帧率超过 50 直接拒绝
    const gif = await renderVideo(fx.paths, store, config, { id: "demo", codec: "gif", everyNthFrame: 2 });
    assert.equal(gif.record.codec, "gif");
    assert.equal(gif.record.everyNthFrame, 2);
    assert.equal((await readFile(gif.file)).subarray(0, 3).toString(), "GIF");
    // GIF 帧数完整、隔帧取的帧数正确（数输出文件里的实际帧数，不信渲染进度）
    const long = await renderVideo(fx.paths, store, config, { id: "demo", composition: "demo-long", codec: "gif" });
    assert.equal(gifFrames(long.file), 160);
    const halved = await renderVideo(fx.paths, store, config, { id: "demo", composition: "demo-long", codec: "gif", everyNthFrame: 2 });
    assert.equal(gifFrames(halved.file), 80);
    await assert.rejects(renderVideo(fx.paths, store, config, { id: "demo", codec: "h264", everyNthFrame: 2 }), {
      code: "INVALID_ARGUMENT",
    });
    await assert.rejects(renderVideo(fx.paths, store, config, { id: "demo", composition: "demo-fast", codec: "gif" }), {
      code: "INVALID_ARGUMENT",
      hint: /--every-nth-frame 2/,
    });

    await assert.rejects(renderVideo(fx.paths, store, config, { id: "demo", codec: "toString" }), {
      code: "INVALID_ARGUMENT",
    });
    // 失败的渲染不留下临时目录
    await assert.rejects(renderVideo(fx.paths, store, config, { id: "broken" }), { code: "ASSET_NOT_FOUND" });
    const { readdir } = await import("node:fs/promises");
    assert.deepEqual(await readdir(fx.paths.tmpDir).catch(() => []), []);
  } finally {
    await fx.cleanup();
  }
});

// @remotion/effects 里大多数特效（色差、缩放模糊、颗粒、暗角、漏光……）跑在 WebGL2 上，
// headless Chrome 默认拿不到 WebGL2 上下文，渲染直接报错。invert、tint 这类走 2D canvas 的测不出来，这里用暗角
const EFFECTS = `import { vignette } from "@remotion/effects/vignette";
import { Solid, Still } from "remotion";

const Vignetted: React.FC = () => (
  <Solid width={64} height={64} color="#ff0000" effects={[vignette({ amount: 1, radius: 0.1, feather: 0.1 })]} />
);

export const Compositions: React.FC = () => <Still id="fx" component={Vignetted} width={64} height={64} />;
`;

// 读 PNG 左上角第一个像素的 RGB：第一行第一个像素左边、上边都没有像素，五种行过滤器下存的都是原值
const firstPixel = async (file: string) => {
  const png = await readFile(file);
  const colorType = png[25];
  assert.ok(colorType === 2 || colorType === 6, `unexpected PNG color type ${colorType}`);
  const idat: Buffer[] = [];
  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at);
    if (png.toString("ascii", at + 4, at + 8) === "IDAT") idat.push(png.subarray(at + 8, at + 8 + length));
    at += 12 + length;
  }
  return [...inflateSync(Buffer.concat(idat)).subarray(1, 4)];
};

test("render 能渲染 WebGL 特效（@remotion/effects），且特效真的生效", async () => {
  const fx = await makeRepo();
  try {
    await symlink(path.join(REPO, "node_modules"), path.join(fx.root, "node_modules"));
    await createVideo(fx.paths, { id: "fx", title: "Effects" });
    await writeFile(path.join(fx.root, "videos/fx/compositions.tsx"), EFFECTS);

    const store = new LocalStorage(path.join(fx.root, ".kineto/store"));
    const { config } = await loadConfig(fx.paths, {});
    const { file } = await renderVideo(fx.paths, store, config, { id: "fx" });
    const [r, g, b] = await firstPixel(file);
    // 暗角把纯红画面的角压成黑色
    assert.ok(r! < 40 && g! < 40 && b! < 40, `expected a dark corner, got rgb(${r}, ${g}, ${b})`);
  } finally {
    await fx.cleanup();
  }
});

// 1×1 的纯蓝 PNG
const BLUE = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPj/HwADBwIAMCbHYQAAAABJRU5ErkJggg==";
const PICTURE = `import { Composition, Img, staticFile, Still } from "remotion";
import { assets } from "./assets.gen";

const Picture: React.FC = () => <Img src={staticFile(assets.pic)} style={{ width: "100%", height: "100%" }} />;

export const Compositions: React.FC = () => (
  <>
    <Composition id="pic" component={Picture} durationInFrames={5} fps={30} width={64} height={64} />
    <Still id="pic-cover" component={Picture} width={64} height={64} />
  </>
);
`;

test("渲染不在别处留垃圾：不写打包缓存、临时文件都在自己的工作目录里，素材也不整份拷进打包产物", async () => {
  const fx = await makeRepo();
  const systemTmp = await mkdtemp(path.join(tmpdir(), "kineto-systmp-"));
  const previous = process.env.TMPDIR;
  // Remotion 的生产打包缓存，按仓库的 node_modules 定位，和夹具仓库无关
  const cacheRoot = path.join(REPO, "node_modules/.cache/webpack");
  const caches = () => list(cacheRoot).filter((d) => d.startsWith("remotion-production")).flatMap((d) => list(path.join(cacheRoot, d))).sort();
  try {
    await symlink(path.join(REPO, "node_modules"), path.join(fx.root, "node_modules"));
    const store = new LocalStorage(path.join(fx.root, ".kineto/store"));
    await createVideo(fx.paths, { id: "pic", title: "Picture" });
    await writeFile(path.join(fx.root, "videos/pic/compositions.tsx"), PICTURE);
    await writeFile(path.join(fx.root, "blue.png"), Buffer.from(BLUE, "base64"));
    const asset = await ingestAsset(fx.paths, store, { source: path.join(fx.root, "blue.png"), license: "CC0-1.0" });
    await linkAsset(fx.paths, "pic", "pic", asset.id);
    const { config } = await loadConfig(fx.paths, {});

    process.env.TMPDIR = systemTmp;
    const cachesBefore = caches();
    const strays = new Set<string>();
    let publicIsLink = false;
    await renderVideo(fx.paths, store, config, {
      id: "pic",
      onProgress: () => {
        for (const name of list(systemTmp)) if (/remotion|react-motion|puppeteer/.test(name)) strays.add(name);
        for (const work of list(fx.paths.tmpDir)) {
          const linked = lstatSync(path.join(fx.paths.tmpDir, work, "bundle", "public"), { throwIfNoEntry: false });
          publicIsLink ||= linked?.isSymbolicLink() === true;
        }
      },
    });

    // 经符号链接目录提供的素材真的画出来了
    const cover = await renderVideo(fx.paths, store, config, { id: "pic", composition: "pic-cover" });
    assert.deepEqual(await firstPixel(cover.file), [0, 0, 255]);
    assert.deepEqual([...strays], []);
    assert.deepEqual(caches(), cachesBefore);
    assert.equal(publicIsLink, true);
    assert.equal(process.env.TMPDIR, systemTmp);
    assert.deepEqual(list(fx.paths.tmpDir), []);
  } finally {
    if (previous === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = previous;
    await rm(systemTmp, { recursive: true, force: true });
    await fx.cleanup();
  }
});

test("成片只在 out/ 留最新一份：重渲覆盖旧的（哪怕是只读的），缓存里不另存；上传失败时成片还在，且不留记录", async () => {
  const fx = await makeRepo();
  try {
    await symlink(path.join(REPO, "node_modules"), path.join(fx.root, "node_modules"));
    await createVideo(fx.paths, { id: "pic", title: "Picture" });
    const compositions = path.join(fx.root, "videos/pic/compositions.tsx");
    const still = (color: string) =>
      `import { AbsoluteFill, Still } from "remotion";\n` +
      `const Fill: React.FC = () => <AbsoluteFill style={{ backgroundColor: "${color}" }} />;\n` +
      `export const Compositions: React.FC = () => <Still id="pic" component={Fill} width={64} height={64} />;\n`;
    const transport = new FakeTransport();
    const settings = { endpoint: "https://cos.example.com", region: "r", bucket: "b", prefix: "", publicUrl: undefined };
    const store = new S3Storage(settings, fx.paths.cacheDir, transport);
    const { config } = await loadConfig(fx.paths, {});

    await writeFile(compositions, still("#ff0000"));
    const first = await renderVideo(fx.paths, store, config, { id: "pic" });
    await chmod(first.file, 0o444);
    await writeFile(compositions, still("#0000ff"));
    const second = await renderVideo(fx.paths, store, config, { id: "pic" });
    assert.equal(second.file, first.file);
    assert.deepEqual(await firstPixel(second.file), [0, 0, 255]);
    assert.deepEqual(list(path.join(fx.root, "out/pic")), ["pic.png"]);
    // 两版都在远端，本机缓存里一份也没有
    assert.equal(transport.objects.size, 2);
    assert.deepEqual(list(fx.paths.cacheDir), []);

    await writeFile(compositions, still("#00ff00"));
    transport.upload = () => Promise.reject(new KinetoError("STORAGE_UNAVAILABLE", "network down", { hint: "retry" }));
    await assert.rejects(renderVideo(fx.paths, store, config, { id: "pic" }), {
      code: "STORAGE_UNAVAILABLE",
      message: /network down.*out\/pic\/pic\.png/,
      hint: "retry",
    });
    assert.deepEqual(await firstPixel(second.file), [0, 255, 0]);
    assert.equal((await readRenders(fx.paths, "pic")).length, 2);
  } finally {
    await fx.cleanup();
  }
});

function list(dir: string): string[] {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { link, mkdir, readdir, readFile, rm, stat, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { KinetoError } from "../errors.ts";
import { S3Storage } from "../storage/s3.ts";
import { LocalStorage } from "../storage/local.ts";
import { FakeTransport } from "../testing/fake-s3.ts";
import { makeRepo } from "../testing/fixture.ts";
import { cleanLocalCopies, cleanWhenIdle } from "./clean.ts";

const SETTINGS = { endpoint: "https://cos.example.com", region: "ap-shanghai", bucket: "demo-1250000000", prefix: "", publicUrl: undefined };

test("clean 清掉暂存区、已退出进程的工作目录和远端已有的缓存；正在跑的工作目录不动", async () => {
  const fx = await makeRepo();
  try {
    const storage = new S3Storage(SETTINGS, fx.paths.cacheDir, new FakeTransport());
    const src = path.join(fx.root, "a.mp4");
    await writeFile(src, "0123456789");
    await storage.put(src, "assets/aa/a.mp4");
    // 暂存区：一份是缓存的硬链接（和缓存共用一份数据），一份是独有的
    await mkdir(path.join(fx.paths.publicDir, "demo"), { recursive: true });
    await link(await storage.fetch("assets/aa/a.mp4"), path.join(fx.paths.publicDir, "demo", "clip.mp4"));
    await writeFile(path.join(fx.paths.publicDir, "demo", "own.txt"), "abc");
    // 工作目录：已退出进程留下的（删），本进程正在用的（留）
    const orphan = path.join(fx.paths.tmpDir, "render-999999999-1", "public");
    const live = path.join(fx.paths.tmpDir, `render-${process.pid}-1`);
    await mkdir(orphan, { recursive: true });
    await writeFile(path.join(orphan, "x.bin"), "12345");
    await mkdir(live, { recursive: true });
    await writeFile(path.join(live, "y.bin"), "keep");

    const report = await cleanLocalCopies(fx.paths, storage);

    assert.deepEqual(report.cache, { removed: [{ key: "assets/aa/a.mp4", bytes: 10 }], kept: [] });
    assert.deepEqual(report.staging, { files: 2, bytes: 3 });
    assert.deepEqual(report.workDirs, { removed: ["render-999999999-1"], bytes: 5 });
    // 硬链接共用的那 10 字节只算一次：暂存区只算独有的 3 字节
    assert.equal(report.freedBytes, 10 + 3 + 5);
    await assert.rejects(stat(fx.paths.publicDir), { code: "ENOENT" });
    await assert.rejects(stat(orphan), { code: "ENOENT" });
    assert.equal(await readFile(path.join(live, "y.bin"), "utf8"), "keep");
  } finally {
    await fx.cleanup();
  }
});

test("clean dryRun 只报告，算出的可腾空间和真删时一样", async () => {
  const fx = await makeRepo();
  try {
    const storage = new S3Storage(SETTINGS, fx.paths.cacheDir, new FakeTransport());
    const src = path.join(fx.root, "a.mp4");
    await writeFile(src, "0123456789");
    await storage.put(src, "assets/aa/a.mp4");
    await mkdir(path.join(fx.paths.publicDir, "demo"), { recursive: true });
    await link(await storage.fetch("assets/aa/a.mp4"), path.join(fx.paths.publicDir, "demo", "clip.mp4"));

    const report = await cleanLocalCopies(fx.paths, storage, { dryRun: true });

    assert.equal(report.freedBytes, 10);
    assert.equal(await readFile(path.join(fx.paths.publicDir, "demo", "clip.mp4"), "utf8"), "0123456789");
    assert.equal(await readFile(await storage.fetch("assets/aa/a.mp4"), "utf8"), "0123456789");
  } finally {
    await fx.cleanup();
  }
});

test("本地后端：暂存区是存储的硬链接，清掉它不碰存储、也不算腾出空间", async () => {
  const fx = await makeRepo();
  try {
    const storage = new LocalStorage(path.join(fx.root, ".kineto", "store"));
    const src = path.join(fx.root, "a.mp4");
    await writeFile(src, "0123456789");
    await storage.put(src, "assets/aa/a.mp4");
    await mkdir(path.join(fx.paths.publicDir, "demo"), { recursive: true });
    await link(await storage.fetch("assets/aa/a.mp4"), path.join(fx.paths.publicDir, "demo", "clip.mp4"));

    const report = await cleanLocalCopies(fx.paths, storage);

    assert.deepEqual(report.staging, { files: 1, bytes: 0 });
    assert.equal(report.freedBytes, 0);
    assert.equal(await readFile(await storage.fetch("assets/aa/a.mp4"), "utf8"), "0123456789");
  } finally {
    await fx.cleanup();
  }
});

test("clean 连 Studio 的打包缓存一起清；.kineto/tmp 里没有主人的草稿只在 scratch 时删", async () => {
  const fx = await makeRepo();
  try {
    const storage = new LocalStorage(path.join(fx.root, ".kineto", "store"));
    const cacheFile = path.join(fx.paths.bundleCacheDir, "remotion-development-4.0.0", "abc", "pack");
    await mkdir(path.dirname(cacheFile), { recursive: true });
    await writeFile(cacheFile, "1234567");
    await mkdir(path.join(fx.paths.tmpDir, "preview"), { recursive: true });
    await writeFile(path.join(fx.paths.tmpDir, "preview", "f.png"), "123");
    await writeFile(path.join(fx.paths.tmpDir, "notes.txt"), "12");
    // 草稿里链到仓库外的目录：只删链接，外面的文件不计大小、更不能删
    const outside = path.join(fx.root, "outside");
    await mkdir(outside);
    await writeFile(path.join(outside, "big.bin"), "x".repeat(100));
    await symlink(outside, path.join(fx.paths.tmpDir, "link"));
    // 本进程自己正在用的目录
    const own = `tool-${process.pid}-x`;
    await mkdir(path.join(fx.paths.tmpDir, own));

    const first = await cleanLocalCopies(fx.paths, storage);
    assert.deepEqual(first.bundleCache, { files: 1, bytes: 7 });
    assert.equal(first.freedBytes, 7);
    await assert.rejects(stat(fx.paths.bundleCacheDir), { code: "ENOENT" });
    assert.deepEqual((await readdir(fx.paths.tmpDir)).sort(), ["link", "notes.txt", "preview", own]);

    const second = await cleanLocalCopies(fx.paths, storage, { scratch: true });
    assert.deepEqual(second.workDirs, { removed: ["link", "notes.txt", "preview"], bytes: 5 });
    assert.deepEqual(await readdir(fx.paths.tmpDir), [own]);
    assert.deepEqual(await readdir(outside), ["big.bin"]);
  } finally {
    await fx.cleanup();
  }
});

test("cleanWhenIdle：别的命令正开着就不清，后端连不上也不抛错；都说明原因", async () => {
  const fx = await makeRepo();
  try {
    const transport = new FakeTransport();
    const storage = new S3Storage(SETTINGS, fx.paths.cacheDir, transport);
    const src = path.join(fx.root, "a.mp4");
    await writeFile(src, "0123456789");
    await storage.put(src, "assets/aa/a.mp4");

    // pid 1 永远活着：当作另一个终端里开着的 Studio
    await mkdir(path.join(fx.paths.tmpDir, "studio-1-x"), { recursive: true });
    const busy = "Other kineto commands are still running: studio-1-x";
    assert.deepEqual(await cleanWhenIdle(fx.paths, storage), { freedBytes: 0, skipped: busy });
    await assert.rejects(cleanLocalCopies(fx.paths, storage, { scratch: true }), { code: "CLEAN_BUSY", message: busy });
    // 只看不删不受影响
    assert.equal((await cleanLocalCopies(fx.paths, storage, { dryRun: true })).freedBytes, 10);
    assert.equal((await storage.cleanCache({ dryRun: true })).removed.length, 1);
    await rm(path.join(fx.paths.tmpDir, "studio-1-x"), { recursive: true });

    transport.probe = () => Promise.reject(new KinetoError("STORAGE_UNAVAILABLE", "offline"));
    assert.deepEqual(await cleanWhenIdle(fx.paths, storage), { freedBytes: 0, skipped: "offline" });
    // 片子已经建好，收尾清理出什么错都不该让 new 失败
    transport.probe = () => Promise.reject(Object.assign(new Error("EACCES: permission denied"), { code: "EACCES" }));
    assert.deepEqual(await cleanWhenIdle(fx.paths, storage), { freedBytes: 0, skipped: "EACCES: permission denied" });
    transport.probe = async () => {};
    assert.deepEqual(await cleanWhenIdle(fx.paths, storage), { freedBytes: 10 });
  } finally {
    await fx.cleanup();
  }
});

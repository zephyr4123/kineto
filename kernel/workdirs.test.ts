import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { makeRepo } from "./testing/fixture.ts";
import { liveWorkDirs, removeOrphanedWorkDirs, withWorkDir } from "./workdirs.ts";

test("清理已死进程遗留的工作目录和下载到一半的文件，保留活进程的与其它文件", async () => {
  const fx = await makeRepo();
  try {
    const dead = 2 ** 22 + 4321;
    // pid 1 是别的用户的活进程：process.kill 报 EPERM 而不是 ESRCH，不能当成已死
    const others = [`render-${process.pid}-2`, "render-1-x", "download-x.png"];
    for (const name of [`render-${dead}-1`, `check-${dead}-demo`, ...others]) {
      await mkdir(path.join(fx.paths.tmpDir, name), { recursive: true });
    }
    await writeFile(path.join(fx.paths.tmpDir, `download-${dead}-1.mp4`), "half");
    await removeOrphanedWorkDirs(fx.paths);
    assert.deepEqual((await readdir(fx.paths.tmpDir)).sort(), others.sort());
    // 别的活进程正在用的：自己的不算，没带 pid 的也不算
    assert.deepEqual(await liveWorkDirs(fx.paths), ["render-1-x"]);
  } finally {
    await fx.cleanup();
  }
});

test("withWorkDir：期间系统临时目录指向工作目录，结束（含抛错）后还原并删掉", async () => {
  const fx = await makeRepo();
  const before = process.env.TMPDIR;
  try {
    const seen = await withWorkDir(fx.paths, "render", async (dir) => {
      assert.equal(tmpdir(), path.join(dir, "tmp"));
      await writeFile(path.join(tmpdir(), "left-behind"), "x");
      return dir;
    });
    assert.match(path.basename(seen), new RegExp(`^render-${process.pid}-`));
    assert.equal(process.env.TMPDIR, before);
    assert.deepEqual(await readdir(fx.paths.tmpDir), []);

    await assert.rejects(withWorkDir(fx.paths, "check", () => Promise.reject(new Error("boom"))), /boom/);
    assert.equal(process.env.TMPDIR, before);
    assert.deepEqual(await readdir(fx.paths.tmpDir), []);
  } finally {
    await fx.cleanup();
  }
});

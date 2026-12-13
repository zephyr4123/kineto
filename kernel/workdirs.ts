// .kineto/tmp 下的私有工作目录：render、check --deep、studio、工具插件各建一个，名字带 pid（<用途>-<pid>-…），正常结束自己删。
// 进程被杀（Ctrl-C、kill -9）时 finally 来不及执行，下次开工前清掉已不存在的进程留下的目录。
// 这两处顺手的清理删不掉也不报错：目录名带着 pid，下一条命令会再试，storage clean 则会如实报错。
import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import path from "node:path";
import type { KinetoPaths } from "./paths.ts";
import { processGone } from "./process.ts";

// download-<pid>-… 是 asset add 下载到一半的文件（kernel/assets）
const ownerPid = (name: string) => Number(/^(?:render|check|studio|tool|download)-(\d+)-/.exec(name)?.[1] ?? 0);

export const listTmp = (paths: KinetoPaths): Promise<string[]> => readdir(paths.tmpDir).catch(() => []);

/** 已不存在的进程留下的（tmpDir 下的名字） */
export const isOrphaned = (name: string): boolean => ownerPid(name) > 0 && processGone(ownerPid(name));

/** 活进程（含本进程）正在用的 */
export const isLive = (name: string): boolean => ownerPid(name) > 0 && !processGone(ownerPid(name));

/** 别的活进程正在用的工作目录名 */
export async function liveWorkDirs(paths: KinetoPaths): Promise<string[]> {
  return (await listTmp(paths)).filter((name) => isLive(name) && ownerPid(name) !== process.pid);
}

export async function removeOrphanedWorkDirs(paths: KinetoPaths): Promise<void> {
  for (const name of (await listTmp(paths)).filter(isOrphaned)) await removeWorkDir(path.join(paths.tmpDir, name)).catch(() => {});
}

// kill -9 之后 Chrome 会多活一阵、还在往目录里写：一次删不干净（ENOTEMPTY），隔一会儿再试
export const removeWorkDir = (dir: string): Promise<void> => rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });

/**
 * 建一个私有工作目录，fn 结束后整个删掉。期间 TMPDIR 指向其中的 tmp/：Remotion 的抽帧、音频和 Chrome 配置
 * 都建在 os.tmpdir() 下、名字不带 pid，不收进来的话进程被杀就没人认领（Windows 不认 TMPDIR，维持原样）。
 * TMPDIR 是整个进程共用的，所以同一进程里不能并行调用；CLI 一个进程只跑一条命令
 */
export async function withWorkDir<T>(
  paths: KinetoPaths,
  purpose: "render" | "check" | "studio" | "tool",
  fn: (dir: string) => Promise<T>,
): Promise<T> {
  await removeOrphanedWorkDirs(paths);
  await mkdir(paths.tmpDir, { recursive: true });
  const dir = await mkdtemp(path.join(paths.tmpDir, `${purpose}-${process.pid}-`));
  const systemTmp = process.env.TMPDIR;
  try {
    await mkdir(path.join(dir, "tmp"));
    process.env.TMPDIR = path.join(dir, "tmp");
    return await fn(dir);
  } finally {
    if (systemTmp === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = systemTmp;
    // 命令的结果（成片已入库，或 fn 自己的报错）比目录删没删掉要紧
    await removeWorkDir(dir).catch(() => {});
  }
}

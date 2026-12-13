// 腾本机磁盘：kineto 在本机留下的副本里，能安全删的都删掉 ——
// 远端后端已有同一份内容的缓存（要用时再下载）、Studio 的暂存区与打包缓存（下次 sync / studio 重建）、已退出进程留下的工作目录。
// 素材库、渲染记录、out/ 里的成片、本地后端的存储一律不碰。
import { rm, stat } from "node:fs/promises";
import path from "node:path";
import { isNodeError, KinetoError } from "../errors.ts";
import { listFiles } from "../files.ts";
import type { KinetoPaths } from "../paths.ts";
import type { CacheCleanup, StorageBackend } from "../storage/types.ts";
import { isOrphaned, listTmp, liveWorkDirs, removeWorkDir } from "../workdirs.ts";

interface Measured {
  files: number;
  bytes: number;
}

export interface CleanReport {
  cache: CacheCleanup;
  staging: Measured;
  bundleCache: Measured;
  workDirs: { removed: string[]; bytes: number };
  // 腾出的磁盘空间：同一份数据的多个硬链接只算一次
  freedBytes: number;
}

export interface CleanOptions {
  dryRun?: boolean;
  // 连 .kineto/tmp 里没有进程认领的东西（抽帧、对照图这类手工草稿）一起删
  scratch?: boolean;
  onProgress?: (done: number, total: number) => void;
}

export async function cleanLocalCopies(
  paths: KinetoPaths,
  storage: StorageBackend,
  { dryRun = false, scratch = false, onProgress }: CleanOptions = {},
): Promise<CleanReport> {
  // 先确认后端连得上：连不上就一个文件都不删，免得暂存区删了、缓存却验不了
  await storage.probe();
  // 先删暂存区和工作目录、最后删缓存：暂存文件多是缓存的硬链接，这样缓存文件删掉时是最后一个链接，大小只算一次
  const staging = await measure(paths.publicDir);
  const bundleCache = await measure(paths.bundleCacheDir);
  if (!dryRun) {
    await rm(paths.publicDir, { recursive: true, force: true });
    await rm(paths.bundleCacheDir, { recursive: true, force: true });
  }
  const live = new Set(await liveWorkDirs(paths));
  const removed = (await listTmp(paths)).filter((name) => (scratch ? !live.has(name) : isOrphaned(name))).sort();
  let workBytes = 0;
  for (const name of removed) {
    const dir = path.join(paths.tmpDir, name);
    workBytes += (await measure(dir)).bytes;
    if (!dryRun) await removeWorkDir(dir);
  }
  const cache = await storage.cleanCache({ dryRun, onProgress });
  const cacheBytes = cache.removed.reduce((sum, o) => sum + o.bytes, 0);
  return {
    cache,
    staging,
    bundleCache,
    workDirs: { removed, bytes: workBytes },
    freedBytes: staging.bytes + bundleCache.bytes + workBytes + cacheBytes,
  };
}

/**
 * 顺手清一次（`new` 用：开新片说明上一条做完了）。别的命令（渲染、Studio……）正开着就不清，免得抽走它在用的素材；
 * 后端连不上这类问题也只说明原因：清不掉不该挡住手头的事
 */
export async function cleanWhenIdle(
  paths: KinetoPaths,
  storage: StorageBackend,
  options: Pick<CleanOptions, "onProgress"> = {},
): Promise<{ freedBytes: number; skipped?: string }> {
  const busy = await liveWorkDirs(paths);
  if (busy.length > 0) return { freedBytes: 0, skipped: `still in use: ${busy.join(", ")}` };
  try {
    return { freedBytes: (await cleanLocalCopies(paths, storage, options)).freedBytes };
  } catch (err) {
    if (!(err instanceof KinetoError)) throw err;
    return { freedBytes: 0, skipped: err.message };
  }
}

// 文件数和独占的字节数（target 也可以是单个文件）：还有别的硬链接的文件（缓存或本地存储里的同一份）删了也腾不出空间，不计
async function measure(target: string): Promise<Measured> {
  const root = await stat(target).catch((err: unknown) => {
    if (isNodeError(err, "ENOENT")) return null;
    throw err;
  });
  const files = !root ? [] : root.isFile() ? [target] : await listFiles(target);
  let bytes = 0;
  for (const file of files) {
    const info = await stat(file);
    if (info.nlink === 1) bytes += info.size;
  }
  return { files: files.length, bytes };
}

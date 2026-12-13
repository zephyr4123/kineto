import path from "node:path";
import { cleanLocalCopies } from "../../kernel/clean/clean.ts";
import { KinetoError } from "../../kernel/errors.ts";
import { pushObjects } from "../../kernel/push/push.ts";
import { LocalStorage } from "../../kernel/storage/local.ts";
import { defineCommand, formatBytes } from "../command.ts";

export const storagePushCommand = defineCommand({
  name: "storage push",
  summary: "Upload the assets and renders this machine has into the shared storage backend",
  options: {
    reupload: {
      type: "boolean",
      description: "Upload again even when the shared copy looks intact (repairs objects reported as STORAGE_OBJECT_CORRUPT)",
    },
  },
  async run(ctx, { flags }) {
    const { config } = await ctx.config();
    if (config.storage.backend === "local") {
      throw new KinetoError("STORAGE_PUSH_NOOP", "storage.backend is local, so there is nothing to push to", {
        hint: "Configure a shared backend (storage.backend: s3) in kineto.config.yaml first.",
      });
    }
    // 来源固定是本机的本地存储目录：切到共享后端之前，所有对象都在那里
    const from = new LocalStorage(path.resolve(ctx.paths.root, config.storage.local.root));
    const to = await ctx.storage();
    const { objects } = await pushObjects(ctx.paths, from, to, {
      reupload: flags.reupload === true,
      onProgress: (i, n) => ctx.progress(`push ${i + 1}/${n}`),
    });
    const count = (s: string) => objects.filter((o) => o.status === s).length;
    const missing = (kind: string) => objects.filter((o) => o.status === "missing" && o.kind === kind).map((o) => o.key);
    const corrupt = objects.filter((o) => o.status === "corrupt").map((o) => o.key);
    return {
      to: to.describe(),
      uploaded: count("uploaded"),
      present: count("present"),
      missingAssets: missing("asset"),
      missingRenders: missing("render"),
      corrupt,
      objects,
    };
  },
  // 缺素材就不算通过：别的机器渲染不了。渲染产物可以合法删除（草稿、腾空间），renders.jsonl 只是历史
  exitCode: (d) => (d.missingAssets.length > 0 || d.corrupt.length > 0 ? 1 : 0),
  human: (d) =>
    [
      `Uploaded ${d.uploaded}, already there ${d.present}.`,
      ...d.objects.filter((o) => o.status === "uploaded" && o.url).map((o) => `  ${o.url}`),
      ...d.missingAssets.map((k) => `error: asset ${k} is neither on this machine nor in the shared storage`),
      ...d.corrupt.map((k) => `error: ${k} on this machine does not match its recorded sha256; not uploaded (re-add the original file)`),
      d.missingRenders.length > 0 && `${d.missingRenders.length} older render(s) are no longer stored anywhere (history only).`,
    ]
      .filter(Boolean)
      .join("\n"),
});

export const storageCleanCommand = defineCommand({
  name: "storage clean",
  summary: "Free disk space: delete local copies the storage backend can give back (asset cache, Studio staging and bundle cache) and everything left in .kineto/tmp",
  options: {
    "dry-run": { type: "boolean", description: "Only report what would be deleted and how much space it would free" },
  },
  // 要删暂存区：和 sync / render 的暂存串行
  mutates: true,
  async run(ctx, { flags }) {
    const storage = await ctx.storage();
    const dryRun = flags["dry-run"] === true;
    const report = await cleanLocalCopies(ctx.paths, storage, { dryRun, scratch: true, onProgress: (i, n) => ctx.progress(`check ${i + 1}/${n}`) });
    return { dryRun, storage: storage.describe(), ...report };
  },
  human: (d) =>
    [
      `${d.dryRun ? "Would free" : "Freed"} about ${formatBytes(d.freedBytes)}:`,
      `  cache: ${d.cache.removed.length} file(s) the ${String(d.storage.backend)} backend holds intact (${formatBytes(d.cache.removed.reduce((s, o) => s + o.bytes, 0))})`,
      `  Studio staging: ${d.staging.files} file(s)${d.dryRun || d.staging.files === 0 ? "" : " (restart a running Studio, or run ./kineto sync)"}`,
      `  Studio bundle cache: ${formatBytes(d.bundleCache.bytes)}`,
      `  left in .kineto/tmp: ${d.workDirs.removed.length === 0 ? "nothing" : `${d.workDirs.removed.join(", ")} (${formatBytes(d.workDirs.bytes)})`}`,
      d.cache.kept.length > 0 && `Kept ${d.cache.kept.length} cached file(s) the backend does not hold intact; they stay on this machine:`,
      ...d.cache.kept.map((o) => `  ${o.key} (${o.reason === "missing" ? "not in the backend" : "differs from the backend"}, ${formatBytes(o.bytes)})`),
    ]
      .filter(Boolean)
      .join("\n"),
});

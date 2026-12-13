// sync：把受控区的记录（video.json、assets/manifest.jsonl）投影成 Remotion 能直接用的形态：
// - src/registry.gen.tsx：把每条视频的 <Compositions /> 挂进同名 <Folder>
// - videos/<id>/assets.gen.ts：素材别名 → staticFile 路径的类型化常量
// - .kineto/public/<id>/<alias><ext>：存储副本的硬链接（Remotion 每次运行只认一个 public dir）。
//   不能用符号链接：Remotion 的静态服务对 symlink 一律回 404（renderer/dist/serve-handler 里 lstat 判定）
import { copyFile, link, mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { listVideos } from "../catalog/catalog.ts";
import type { VideoManifest } from "../catalog/schema.ts";
import { writeFileAtomic } from "../atomic.ts";
import { KinetoError, isNodeError } from "../errors.ts";
import { videoDir, type KinetoPaths } from "../paths.ts";
import { assetStorageKey, readManifest, type AssetRecord } from "../assets/assets.ts";
import type { StorageBackend } from "../storage/types.ts";

const REGISTRY_HEADER = "// 由 `./kineto sync` 生成，勿手改。新增视频请用 `./kineto new`。\n";
const ASSETS_HEADER =
  "// 由 `./kineto sync` 生成，勿手改。素材用 `./kineto asset add <file> --to <video> --as <alias>` 登记。\n" +
  "// 用法：<Img src={staticFile(assets.logo)} />\n";

const componentName = (id: string) => `V_${id.replaceAll("-", "_")}`;

export function renderRegistry(ids: string[]): string {
  if (ids.length === 0) {
    return `${REGISTRY_HEADER}\nexport const Registry: React.FC = () => {\n  return <></>;\n};\n`;
  }
  const imports = ids
    .map((id) => `import { Compositions as ${componentName(id)} } from "../videos/${id}/compositions";`)
    .join("\n");
  const folders = ids
    .map((id) => `      <Folder name="${id}">\n        <${componentName(id)} />\n      </Folder>`)
    .join("\n");
  return (
    `${REGISTRY_HEADER}import { Folder } from "remotion";\n${imports}\n\n` +
    `export const Registry: React.FC = () => {\n  return (\n    <>\n${folders}\n    </>\n  );\n};\n`
  );
}

export interface AssetEntry {
  alias: string;
  ext: string;
}

export function renderAssetsModule(videoId: string, entries: AssetEntry[]): string {
  if (entries.length === 0) return `${ASSETS_HEADER}\nexport const assets = {} as const;\n`;
  const lines = entries.map((e) => `  ${e.alias}: "${videoId}/${e.alias}${e.ext}",`).join("\n");
  return `${ASSETS_HEADER}\nexport const assets = {\n${lines}\n} as const;\n`;
}

export interface MissingAsset {
  video: string;
  alias: string;
  key: string;
  // missing：存储里没有；corrupt：远端内容与哈希对不上（下载时验出）
  reason: "missing" | "corrupt";
}

export interface UnresolvedAsset {
  video: string;
  alias: string;
  asset: string;
}

export interface SyncResult {
  // 内容需要更新的生成文件（check 模式下即漂移清单），相对仓库根
  drift: string[];
  written: string[];
  staged: number;
  missing: MissingAsset[];
  // 引用了 manifest 里没有的素材：不让一条视频的问题拖垮全库 sync，交给 check 报错
  unresolved: UnresolvedAsset[];
}

export async function syncAll(
  paths: KinetoPaths,
  storage: StorageBackend,
  // stage：只暂存这些视频的素材（默认全部）。只动一条视频的命令点名它就行，不必把全库素材都取回本机
  options: { check?: boolean; stage?: string[] } = {},
): Promise<SyncResult> {
  const [videos, manifest] = await Promise.all([listVideos(paths), readManifest(paths)]);
  // 解析不了的素材引用不中断全库 sync：记入 unresolved，由 checkRepo 报 ASSET_NOT_FOUND
  const unresolved: UnresolvedAsset[] = [];
  const resolved = videos.map((v) => {
    const { assets, dangling } = resolveAssets(v, manifest);
    unresolved.push(...dangling);
    return { video: v, assets };
  });

  const expected = new Map<string, string>([
    [paths.registryFile, renderRegistry(videos.map((v) => v.id))],
    ...resolved.map(
      ({ video, assets }) =>
        [
          assetsModuleFile(paths, video.id),
          renderAssetsModule(
            video.id,
            assets.map(({ alias, record }) => ({ alias, ext: record.ext })),
          ),
        ] as const,
    ),
  ]);

  const drift: string[] = [];
  for (const [file, content] of expected) {
    if ((await readOrNull(file)) !== content) drift.push(path.relative(paths.root, file));
  }
  if (options.check) return { drift, written: [], staged: 0, missing: [], unresolved };

  for (const rel of drift) await writeFileAtomic(path.join(paths.root, rel), expected.get(path.join(paths.root, rel))!);

  // 整个重建（全部，或点名的那几条视频的目录）：别名改名、素材解绑后不会留下陈旧链接
  const { stage } = options;
  if (!stage) await rm(paths.publicDir, { recursive: true, force: true });
  await mkdir(paths.publicDir, { recursive: true });
  let staged = 0;
  const missing: MissingAsset[] = [];
  for (const { video, assets } of resolved) {
    if (stage && !stage.includes(video.id)) continue;
    await rm(path.join(paths.publicDir, video.id), { recursive: true, force: true });
    const result = await stageAssets(storage, video.id, assets, paths.publicDir);
    staged += result.staged;
    missing.push(...result.missing);
  }
  return { drift, written: drift, staged, missing, unresolved };
}

export const assetsModuleFile = (paths: KinetoPaths, id: string) => path.join(videoDir(paths, id), "assets.gen.ts");

// 只处理一条视频：写它的 assets.gen.ts、把它的素材暂存进 publicDir/<id>/。
// 渲染用它而不是 syncAll——别的视频坏了或缺素材，不该拖累这一条。
export async function syncVideo(
  paths: KinetoPaths,
  storage: StorageBackend,
  video: VideoManifest,
  publicDir: string,
): Promise<{ written: boolean; staged: number; missing: MissingAsset[] }> {
  const assets = await resolveStrict(paths, video);
  const file = assetsModuleFile(paths, video.id);
  const content = renderAssetsModule(
    video.id,
    assets.map(({ alias, record }) => ({ alias, ext: record.ext })),
  );
  const written = (await readOrNull(file)) !== content;
  if (written) await writeFileAtomic(file, content);
  return { written, ...(await stageVideoAssets(paths, storage, video, publicDir, assets)) };
}

// 只把这条视频的素材暂存进 publicDir/<id>/，不写任何受控文件（check --deep 用它，保持只读）
export async function stageVideoAssets(
  paths: KinetoPaths,
  storage: StorageBackend,
  video: VideoManifest,
  publicDir: string,
  resolved?: { alias: string; record: AssetRecord }[],
): Promise<{ staged: number; missing: MissingAsset[] }> {
  const assets = resolved ?? (await resolveStrict(paths, video));
  await rm(path.join(publicDir, video.id), { recursive: true, force: true });
  return stageAssets(storage, video.id, assets, publicDir);
}

async function resolveStrict(paths: KinetoPaths, video: VideoManifest) {
  const { assets, dangling } = resolveAssets(video, await readManifest(paths));
  const first = dangling[0];
  if (first) {
    throw new KinetoError("ASSET_NOT_FOUND", `videos/${video.id} references unknown asset ${first.asset} as "${first.alias}"`, {
      hint: "Register the file with `./kineto asset add` first; it links the alias for you with --to/--as.",
    });
  }
  return assets;
}

async function stageAssets(
  storage: StorageBackend,
  videoId: string,
  assets: { alias: string; record: AssetRecord }[],
  publicDir: string,
): Promise<{ staged: number; missing: MissingAsset[] }> {
  const dir = path.join(publicDir, videoId);
  await mkdir(dir, { recursive: true });
  let staged = 0;
  const missing: MissingAsset[] = [];
  for (const { alias, record } of assets) {
    const key = assetStorageKey(record);
    let local: string;
    try {
      local = await storage.fetch(key);
    } catch (err) {
      // 一个素材取不到不拖垮整次同步（会牵连 new / asset add / studio 等所有命令）：记下来，交给 check 报告
      if (err instanceof KinetoError && (err.code === "STORAGE_OBJECT_MISSING" || err.code === "STORAGE_OBJECT_CORRUPT")) {
        missing.push({ video: videoId, alias, key, reason: err.code === "STORAGE_OBJECT_CORRUPT" ? "corrupt" : "missing" });
        continue;
      }
      throw err;
    }
    await hardlinkOrCopy(local, path.join(dir, `${alias}${record.ext}`));
    staged++;
  }
  return { staged, missing };
}

function resolveAssets(video: VideoManifest, manifest: Map<string, AssetRecord>) {
  const assets: { alias: string; record: AssetRecord }[] = [];
  const dangling: UnresolvedAsset[] = [];
  for (const [alias, id] of Object.entries(video.assets).sort(([a], [b]) => a.localeCompare(b))) {
    const record = manifest.get(id);
    if (record) assets.push({ alias, record });
    else dangling.push({ video: video.id, alias, asset: id });
  }
  return { assets, dangling };
}

// 硬链接不额外占磁盘；存储目录配到了另一个卷（EXDEV）或文件系统不支持时退回复制
async function hardlinkOrCopy(src: string, dest: string): Promise<void> {
  try {
    await link(src, dest);
  } catch (err) {
    if (!isNodeError(err, "EXDEV") && !isNodeError(err, "EPERM") && !isNodeError(err, "ENOTSUP")) throw err;
    await copyFile(src, dest);
  }
}

async function readOrNull(file: string): Promise<string | null> {
  try {
    return await readFile(file, "utf8");
  } catch (err) {
    if (isNodeError(err, "ENOENT")) return null;
    throw err;
  }
}

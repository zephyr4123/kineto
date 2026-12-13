import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

const read = async (file: string) => JSON.parse(await readFile(path.join(import.meta.dirname, "..", file), "utf8"));

// Dependabot 只升 Remotion、不动 mediabunny：两边对不上时 npm 会给 Remotion 的每个包各装一份（共 6 份、70MB）
test("mediabunny 锁在 @remotion/media 依赖的那个版本", async () => {
  const [own, media] = await Promise.all([read("package.json"), read("node_modules/@remotion/media/package.json")]);
  assert.equal(own.dependencies.mediabunny, media.dependencies.mediabunny);
});

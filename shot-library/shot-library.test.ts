import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const ROOT = import.meta.dirname;
const USES = [
  "opening", "present/interface", "present/text", "present/data", "present/action",
  "emphasis", "transition", "rhythm", "ending",
];
const FIELDS = ["画面", "适合", "不适合", "节奏", "需要"];

const indexes = USES.map((use) => {
  const dir = path.join(ROOT, "shots", use);
  const text = readFileSync(path.join(dir, "index.md"), "utf8");
  const shots = text.split(/^### /m).slice(1).map((block) => {
    const [heading = "", ...lines] = block.trim().split("\n");
    const m = /^.+ · \[([a-z0-9-]+)\]\((\S+\.md)\)$/.exec(heading);
    assert.ok(m, `${use}/index.md 标题格式不对：${heading}`);
    const fields = lines.map((line) => /^- ([^：]+)：(.+)$/.exec(line)?.[1] ?? `无法识别：${line}`);
    return { key: m[1]!, card: path.join(dir, m[2]!), fields };
  });
  return { use, dir, text, shots };
});
const shots = indexes.flatMap((i) => i.shots);
const keys = new Set(shots.map((s) => s.key));

test("150 个镜头，每个只出现一次，字段齐全", () => {
  assert.equal(shots.length, 150);
  assert.equal(keys.size, 150);
  for (const s of shots) {
    const extra = s.fields.length > FIELDS.length ? ["用过"] : [];
    assert.deepEqual(s.fields, [...FIELDS, ...extra], s.key);
  }
});

test("详情链接都存在，详情卡都有概述指向", () => {
  const linked = new Set(shots.map((s) => s.card));
  for (const file of linked) assert.ok(existsSync(file), `链接指向不存在的文件：${file}`);
  for (const { dir } of indexes) {
    for (const name of readdirSync(dir)) {
      if (name.endsWith(".md") && name !== "index.md") {
        assert.ok(linked.has(path.join(dir, name)), `没有概述指向：${path.join(dir, name)}`);
      }
    }
  }
});

test("概述和使用记录里提到的镜头名都真实存在", () => {
  const usage = path.join(ROOT, "usage");
  const records = readdirSync(usage, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({ name: `usage/${f}`, text: readFileSync(path.join(usage, f), "utf8") }));
  // 连字符小写词里，不是镜头名的在这里列明，拼错的镜头名才查得出来
  const others = new Set(["snug-todesk", "snug-2k", "video-shotcraft"]);
  for (const { name, text } of [...indexes.map((i) => ({ name: `shots/${i.use}/index.md`, text: i.text })), ...records]) {
    const prose = text.replace(/\]\([^)]*\)/g, "]").replace(/`[^`]*`/g, "");
    for (const [word] of prose.matchAll(/(?<![\w/.-])[a-z]+(?:-[a-z0-9]+)+(?![\w/.-])/g)) {
      assert.ok(keys.has(word) || others.has(word), `${name} 提到不存在的镜头：${word}`);
    }
  }
});

test("27 条准则都有白话版", () => {
  const dir = path.join(ROOT, "rules");
  const text = readdirSync(dir).map((f) => readFileSync(path.join(dir, f), "utf8")).join("");
  const counts = { R: 4, Q: 11, S: 5, C: 3, P: 4 };
  for (const [group, n] of Object.entries(counts)) {
    for (let i = 1; i <= n; i++) assert.ok(text.includes(`〔${group}${i}〕`), `缺 ${group}${i}`);
  }
});

const dist = path.join(ROOT, "gallery/dist/data.js");
test("和看板里的镜头对得上", { skip: existsSync(dist) ? false : "本机没有生成看板" }, () => {
  const source = readFileSync(dist, "utf8");
  const book = JSON.parse(source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1)) as { shots: { key: string }[] };
  assert.deepEqual([...keys].sort(), book.shots.map((s) => s.key).sort());
});

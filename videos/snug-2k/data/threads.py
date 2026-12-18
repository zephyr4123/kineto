"""由 Issue、PR、讨论区、版本的清单生成 threads.ts（片中发牌那一镜用）。不收标题：只收编号、作者、时刻、状态。

用法：python -I threads.py <素材目录 snug-2k-materials>
输入取自 gh 命令（存放在 <素材目录>/repo/）：
  gh issue list -R zephyr4123/snug --state all --limit 200 --json number,author,createdAt,state,...  > issues.json
  gh pr list    -R zephyr4123/snug --state all --limit 200 --json number,author,createdAt,state,mergedAt,... > prs.json
  discussions.json（GraphQL 取的讨论区）、gh release list --json tagName,publishedAt > releases.json
"""

import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

src = Path(sys.argv[1]) / "repo"
BJ = timezone(timedelta(hours=8))
T0 = datetime(2026, 11, 13, tzinfo=BJ)


def minute(iso: str) -> int:
    return int((datetime.fromisoformat(iso.replace("Z", "+00:00")).astimezone(BJ) - T0).total_seconds() // 60)


def login(a) -> str:
    return (a or {}).get("login") or "ghost"


rows = []
for i in json.loads((src / "issues.json").read_text()):
    rows.append((minute(i["createdAt"]), "issue", i["number"], login(i["author"]), i["state"] == "CLOSED"))
for p in json.loads((src / "prs.json").read_text()):
    rows.append((minute(p["createdAt"]), "pr", p["number"], login(p["author"]), bool(p.get("mergedAt"))))
for d in json.loads((src / "discussions.json").read_text())["data"]["repository"]["discussions"]["nodes"]:
    rows.append((minute(d["createdAt"]), "discussion", d["number"], login(d.get("author")), False))
rows.sort()
releases = sorted((minute(r["publishedAt"]), r["tagName"]) for r in json.loads((src / "releases.json").read_text()))

out = Path(__file__).parent / "threads.ts"
lines = [
    "// 由 data/threads.py 生成，勿手改。时刻是北京时间 11-13 0 点起的分钟数；done：Issue 已关闭、PR 已合并。",
    'export type Thread = readonly [minute: number, kind: "issue" | "pr" | "discussion", number: number, author: string, done: boolean];',
    "export const THREADS: readonly Thread[] = [",
    *[f'  [{m}, "{k}", {n}, "{a}", {"true" if d else "false"}],' for m, k, n, a, d in rows],
    "];",
    "export const RELEASES: readonly (readonly [minute: number, tag: string])[] = [",
    *[f'  [{m}, "{t}"],' for m, t in releases],
    "];",
    "",
]
out.write_text("\n".join(lines))
print(out, len(rows), "threads", len(releases), "releases")

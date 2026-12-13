"""按作者 references/sound-design.md §3.1 的词汇表去 Freesound 搜候选，只收 CC0。结果写 work/sfx-candidates.json"""
import json, pathlib, subprocess, time
CLI = pathlib.Path(__file__).parents[2] / "upstream/assets/scripts/sfx-source.py"
OUT = pathlib.Path(__file__).parent / "work/sfx-candidates.json"
Q = {
 "whoosh": (["whoosh", "fast whoosh", "soft whoosh", "deep whoosh"], 4),
 "impact": (["cinematic impact", "deep impact", "sub drop", "metal impact"], 8),
 "riser": (["riser", "cinematic riser", "reverse cymbal", "tension build"], 12),
 "sparkle": (["sparkle", "shimmer", "glass chime"], 6),
 "transition": (["transition swoosh", "tape stop", "glitch transition", "film burn"], 5),
 "typing": (["keyboard typing", "mechanical keyboard", "typewriter key", "typewriter carriage"], 12),
 "click": (["mouse click", "switch click", "light switch", "button press"], 2),
 "camera": (["camera shutter", "film projector", "camera flash", "polaroid camera"], 10),
 "paper": (["paper slide", "page turn", "card flip", "dealing cards", "rubber stamp"], 5),
 "pop": (["pop", "bubble pop", "cork pop"], 1.5),
 "mech": (["ratchet", "latch click", "flip clock", "gear mechanism"], 6),
 "glass": (["glass clink", "glass shatter", "ice crack"], 5),
 "pen": (["marker writing", "pencil writing", "chalk writing", "tape rip"], 8),
 "tech": (["digital glitch", "scanner", "radar", "static burst"], 5),
 "ambience": (["room tone", "low drone", "vinyl crackle", "applause"], 60),
}
done = json.loads(OUT.read_text()) if OUT.exists() else {}
for cat, (queries, dur) in Q.items():
    for q in queries:
        key = f"{cat}|{q}"
        if key in done: continue
        r = subprocess.run(["python3", str(CLI), "search", q, "--max-duration", str(dur), "--limit", "12"], capture_output=True, text=True)
        if r.returncode: print("✗", key, r.stderr.strip()[-200:]); raise SystemExit(1)
        done[key] = json.loads(r.stdout)["results"]
        OUT.write_text(json.dumps(done, ensure_ascii=False, indent=1))
        print("✓", key, len(done[key]), flush=True)
        time.sleep(1.5)

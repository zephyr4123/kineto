# Changelog

All notable changes to kineto are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/). Pushing a version tag such as `v1.0.0` publishes the matching section
as a GitHub release; tags with a hyphen (`v1.1.0-rc.1`) become prereleases.

## [Unreleased]

### Changed

- Remotion 4.0.551 (from 4.0.540) and `mediabunny` 1.66.8, with the agent skills to match: run `./kineto setup --update` after pulling.
- `shot-library`: picking now starts from the film's main line, before any shot is chosen, and the look of the samples is no longer a starting point. Both come from `vidoc-promo`, whose first version was assembled shot by shot and had to be redone.

## [1.3.0] - 2026-12-13

### Added

- `shot-library/`: 150 shots to choose from when planning a video, each with what it shows, when it fits and when it does not, plus craft rules and a record of which shots past videos used and what came of it. Agents reach it through the `shot-library` skill, only when you ask. The shots come from video-shotcraft (Apache-2.0). `./kineto check` ignores the directory, since none of it is bundled into a video.
- `engine/snug/monitor` (the external display and the device pose: `Pose`, `poseTransform`, `FloorShadow`) and `engine/snug/touch` (the finger, its contact mark and the tap ripple, now with a colour option), moved out of `snug-demo` now that a second Snug video uses them.
- `engine/snug/repo`: `RepoCard` takes a `repo` (owner, name, description, language) so a video can show a repository other than Snug's own.
- `engine/snug/desk`: the three-screen demo stage (the MacBook and iPhone with their footage, shot keyframes and layouts, the finger, window flights, the cut list builder `createEdl` and the facts measured from the footage), moved out of `snug-demo` now that a second Snug video uses it. A video plugs in with a `DeskRig`: its cut list, footage sources and flight icons, and optionally where the remote picture sits on the phone, the app chrome around it and how long the finger holds before a drag.
- `engine/snug/phone`: `Phone` takes `ink` (`"dark"` or `"light"`) for the status bar, so a remote app that shows the picture on black gets white status text; a `DeskRig` sets it with `statusBar`.
- `engine/snug/desk`: a `Display` can take `w`, the width the phone footage is laid out at. When a remote app's picture is taller and narrower than the footage, the footage fills the height and is cropped at both sides, and finger positions follow it. `statusBar: "none"` hides the time and status icons for remote apps that run full screen.
- The videos `snug-sunlogin`, `snug-asklink` and `snug-todesk`: launch promos for Snug with the remote desktop apps Sunlogin, AskLink and ToDesk.

### Changed

- `./kineto render` writes the file to `out/<id>/<composition>.<ext>`, replacing the previous version there, and returns that path. Renders are no longer kept in `.kineto/cache`, so drafts do not pile up on this machine; every version stays in the storage backend, and `renders.jsonl` is unchanged. If the upload fails, the rendered file is still in `out/`.
- `asset add`, `asset link`, `asset unlink` and `tool` with `--to <video>` fetch the assets of that video only, and `new` and `setup` fetch none. They used to download every video's assets, which also undid `storage clean` right away. `sync` only regenerates `registry.gen.tsx` and the `assets.gen.ts` files now; its output no longer has `staged` and `missing`. `studio` without an id still fetches the whole library.
- `./kineto new` cleans up after the previous video: it deletes the local copies the storage backend can give back, as `storage clean` does, and reports the freed space as `cleaned`. It skips this while a render, a Studio or another tool is running, or when the backend cannot be reached, and never touches `out/`.
- `storage clean` also deletes Studio's bundle cache (about 100 MB per video opened) and everything in `.kineto/tmp` that no running command owns, so scratch files put there go away with it. It refuses with `CLEAN_BUSY` while another kineto command is running, since it would delete files that command is reading; `--dry-run` always works.
- `npm run verify` runs `./kineto check` instead of `check --deep`, which downloaded the whole asset library on every run and skipped every video with assets in CI anyway. Run `check --deep` yourself after changing `engine/` or upgrading Remotion.
- `@remotion/google-fonts` is gone (nothing used it; fonts are registered assets loaded with `@remotion/fonts`), and `mediabunny` is pinned to the version Remotion uses instead of being installed seven times. `node_modules` is 130 MB smaller.

### Fixed

- Rendering, `check --deep` and the tests no longer fill the disk. Each bundle left about 80 MB in `node_modules/.cache/webpack` that no later run could reuse; bundles are now made without that cache, and render just as fast. After updating, delete `node_modules/.cache` once.
- Temporary files Remotion creates while rendering (the bundle, frames, the Chrome profile) now live in the command's own work dir under `.kineto/tmp`. A render killed midway used to leave them in the system temp dir for good; now the next render removes them.
- A render no longer copies the video's assets into its bundle, so it needs that much less temporary space (about 600 MB for a video with screen recordings).
- Stopping `./kineto studio` (Ctrl-C, `kill`, or closing the terminal) stops Remotion Studio with it and exits 0. Killing only the `./kineto` process used to leave Studio running in the background.
- `asset add <url>` deletes the partial file when a download breaks off, and reports `DOWNLOAD_FAILED`.

## [1.2.0] - 2026-11-16

### Added

- `./kineto storage clean` frees disk space. It deletes cached copies that the shared backend holds intact (the remote sha256 must match the local file; they are downloaded again when needed), the Studio staging area and work dirs left by killed processes, and keeps every cached file the backend does not hold intact. `--dry-run` reports what would go and how much space it frees. The local backend's store is never touched.
- `engine/`: `Counter` (an odometer-style rolling number), `camera.ts` (per-chapter camera keyframes joined into one path), `Glyph` (an SVG icon scaled by its long side), and in `motion.ts` the easings `outExpo`, `outQuint`, `inOutQuint` and the helpers `prog`, `punch`, `typed`, `mix`.
- `engine/speakmore/`: pieces shared by the SpeakMore promo series (floating bar, seal, Mac and Windows desktops, brand logos, icons), and the videos `speakmore-promo` to `speakmore-promo-4`.
- `engine/snug/`: the iPhone frame and the GitHub repository card shared by the Snug videos, and the videos `snug-promo` (a vertical launch promo) and `snug-demo` (a demo cut from three screens recorded at once).
- `npm run ship` lands a branch on main: it pushes the branch, waits for CI, then fast-forwards main to the same commit, so render records keep pointing at commits on main.
- A `conventions` CI check on every push: no AI attribution lines in commits, commits that touch one video start their subject with its id, branches that change kineto itself update this changelog, and new render records point at commits in the branch's history.
- `AGENTS.md` has a Git and GitHub section (branches, commits, changelog, landing on main, Dependabot) and the maintainer's collaboration rules; shared agent memory lives in `.memory/`.

### Changed

- Dependabot no longer opens pull requests for major versions; those are upgraded by hand.
- Remotion 4.0.540 (from 4.0.532), with the agent skills to match: run `./kineto setup --update` after pulling.
- CI fails when the `remotion` / `@remotion/*` packages are pinned to different versions, and Dependabot keeps them in one group, so a split upgrade can no longer be merged.

## [1.1.0] - 2026-10-04

### Added

- `@remotion/effects` is installed and its effects render. Most of them (noise, vignette, light leak, chromatic aberration…) run on WebGL2, so renders now ask Chrome for a GL backend: ANGLE on macOS and Windows, SwiftShader (`swangle`) on Linux servers and CI without a GPU. The same setting applies to `./kineto render`, `npx remotion` and Studio. An end-to-end test renders a WebGL effect and checks that it took effect.
- `mediabunny`, so a composition's `calculateMetadata` can measure media, for example to let voiceover lengths set the timeline.
- `engine/motion.ts`: `tween`, `clamp`, easing presets and camera `shake`, shared by more than one video.
- Sample video `coffee-life` (一杯咖啡的一生): a two-minute vertical explainer with code-drawn illustrations next to people-free stock photos, a Tencent TTS voiceover that drives the timeline, and two cover stills (16:9 and 3:4).

### Fixed

- Effects that need WebGL2 failed in headless renders because Chrome had no WebGL2 context.

## [1.0.0] - 2026-10-03

First stable release.

### CLI and kernel

- `./kineto` as the only way to change records: JSON output when piped, stable exit codes (`0` ok, `1` error, `2` usage), errors with a `code` and a `hint`.
- Video catalog: `new`, `list`, `show`, `update`; one directory per video under `videos/<id>/`.
- Asset library: `asset add`, `link`, `unlink`, `update`, `list`. Assets are content-addressed and every entry needs a license.
- `render` for videos, scenes, GIFs and `<Still>` images. Each render is stored and appended to `renders.jsonl` with git sha, codec and Remotion version. GIFs above 50 fps are rejected because browsers slow them down; `--every-nth-frame` lowers the rate.
- `check` (and `check --deep`) validates records, composition ids, generated files and stored assets. It is the CI gate.
- `studio`, `sync`, `doctor`, `setup`, `--version`.
- Commands that change records take a repository lock, so parallel agents are safe.

### Storage

- Local storage backend (default, zero configuration).
- S3-compatible backend for Tencent COS, AWS S3, Cloudflare R2, Alibaba OSS and MinIO, with a local read-only cache, content type and long-lived cache headers on upload, and a `publicUrl` that puts shareable links into render records.
- `storage push` uploads this machine's assets and renders to the shared backend without re-reading objects the backend already holds intact.
- Integrity checks on both ends: sources are hashed before upload, downloads are verified before they enter the local cache, and `check --deep` reports damaged objects. `asset add --reupload` and `storage push --reupload` repair them.
- `envFile` in `kineto.config.yaml` reads `${ENV}` secrets from a `chmod 600` file outside the repository.

### Tools

- Plugin host: `tool list` and `tool <name>`. Plugins in `tools/<name>/` run only when enabled in `kineto.config.yaml`, and their results enter the asset library with license and provenance.
- `tts`: text to voiceover WAV (Tencent Cloud TTS).
- `transcribe`: speech to captions JSON for `@remotion/captions` (local whisper.cpp). Word-level timing for languages written with spaces; phrase-level for Chinese, Japanese and Korean, one caption page per phrase. `--hint` tells whisper how proper nouns are spelled.

### Agents and project

- `AGENTS.md` with the rules agents follow; the official Remotion agent skills are installed by `./kineto setup`.
- Sample video `corner-hit` and the promo `kineto-promo`, both made with kineto.
- CI on Node 22.18 and 24, release workflow on `v*` tags, Dependabot for actions and npm.

[Unreleased]: https://github.com/zephyr4123/kineto/compare/v1.3.0...HEAD
[1.3.0]: https://github.com/zephyr4123/kineto/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/zephyr4123/kineto/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/zephyr4123/kineto/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/zephyr4123/kineto/releases/tag/v1.0.0

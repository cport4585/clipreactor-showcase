# ClipReactor

**A system I built that turns long videos into finished shorts.** AI agents choose the moments. Code edits them, checks the result and gets them ready to publish.

### [Open the page](https://cport4585.github.io/clipreactor-showcase/)

[![The ClipReactor dashboard: reviewing a video, its subtitles and its timeline](docs/panel.webp)](https://cport4585.github.io/clipreactor-showcase/)

The dashboard I use every day, in Spanish. The campaign on screen is a made-up example.

## How it works

1. **It finds the moment.** It transcribes hours of footage, and an agent proposes the part worth clipping, with a hook and a title.
2. **It edits and checks.** Code cuts the clip, adds subtitles and music, and runs up to 90 checks. If one fails, the video goes back.
3. **I decide, it learns.** I approve or correct every video, and each correction changes how the agents choose next time.

## Real results

[![4,392,725 measured views from 790 posts, day by day](docs/results.webp)](https://cport4585.github.io/clipreactor-showcase/#results)

## Under the hood

| | |
|---|---|
| **Size** | 99,000 lines of Python, tests included, and 16,000 of JavaScript and CSS |
| **Tests** | 1,457, run on every push without touching a real account |
| **Agents** | Eight, on Claude Code and Antigravity, launched and watched by a scheduler that is a program, not a model |
| **Rendering** | FFmpeg, OpenCV and Whisper, driven by a validated plan |
| **Dashboard** | Ten screens built with native ES modules, served by Python's standard library, with live updates |
| **Publishing** | The Buffer, Meta and YouTube APIs |

## The code is private

ClipReactor is proprietary, so its code is not here. If you are reviewing my work, [ask me for access](https://github.com/cport4585/clipreactor-showcase/issues/new?title=Access%20request) and I can invite you.

© 2026 cport4585. All rights reserved. See [LICENSE](LICENSE).

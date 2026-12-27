[![Long footage in. Finished shorts out. Footage is cut and becomes a vertical video](docs/hero.webp)](https://cport4585.github.io/clipreactor-showcase/)

# ClipReactor

**The system I built to run my own clipping work.** It takes long footage, finds the moments worth clipping, edits them, measures the result and lines it up for publishing. In its first six weeks it published 800+ posts on Instagram, TikTok and YouTube and reached almost 4.4 million measured views.

### [Open the interactive page](https://cport4585.github.io/clipreactor-showcase/)

There you can take a finished reel apart on its own timeline, see the 90 checks it has to pass and move through the dashboard.

## Take one apart

[![A finished reel next to its timeline: picture, subtitles, voice, music and decisions](docs/reel.webp)](https://cport4585.github.io/clipreactor-showcase/#reel)

## How it works

[![Agents decide. Code guarantees.](docs/how.webp)](https://cport4585.github.io/clipreactor-showcase/#how)

1. **Read the footage.** Every word gets a start and an end, speakers are told apart by voice, and scenes are indexed.
2. **Propose an idea.** An agent picks a moment, a hook and a title, and has to show evidence for each.
3. **Write a plan.** The editing agent never touches video. It writes a plan, and a schema rejects anything invalid.
4. **Render it.** One plan always gives the same video: cuts, tracking, subtitles, music and mix.
5. **Measure it.** The finished file is measured against its plan and its rules. A failure goes back to the editor.
6. **Learn from the answer.** I approve or correct, and each correction changes how the agents decide next time.

## 90 checks

[![The full list of 90 automated checks](docs/checks.webp)](https://cport4585.github.io/clipreactor-showcase/#checks)

## The dashboard

| Review | Editor |
|---|---|
| ![Review screen](assets/img/panel-review.webp) | ![Video editor](assets/img/panel-editor.webp) |
| **Subtitles** | **Results, real figures** |
| ![Word-by-word subtitle editor](assets/img/panel-subtitles.webp) | ![Results screen](assets/img/panel-results.webp) |

## Results

[![4,392,725 measured views, day by day](docs/results.webp)](https://cport4585.github.io/clipreactor-showcase/#results)

## Under the hood

| | |
|---|---|
| **Size** | 99,000 lines of Python, tests included, and 16,000 of JavaScript and CSS |
| **Tests** | 1,457, run on every push without touching a real account. One builds a whole campaign and renders four videos |
| **Agents** | Eight, on Claude Code and Antigravity, launched and watched by a scheduler that is a program, not a model |
| **Rendering** | FFmpeg, OpenCV and Whisper, driven by a validated plan |
| **Dashboard** | Ten screens on Python's standard-library server and native ES modules, with live updates |
| **Learning** | 289 rules and 567 lessons, stored as plain data that can be read and corrected |
| **Publishing** | The Buffer, Meta and YouTube APIs |

## About this repository

The code of ClipReactor is private and proprietary, so it is not here. This repository holds only the page you have just seen. If you are reviewing my work, [ask me for access](https://github.com/cport4585/clipreactor-showcase/issues/new?title=Access%20request) and I can invite you.

The sample footage is drawn, not a client's. The results are real: titles, creators and accounts are hidden.

© 2026 cport4585. All rights reserved. See [LICENSE](LICENSE).

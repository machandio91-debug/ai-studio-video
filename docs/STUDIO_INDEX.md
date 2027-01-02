# Studio index: everything we have, in one place

Owner, 2 Jan 2027: one place for every repo, tool and rule, so that every chat, new or old, knows it and works by it.
This file only points: the rules and recipes stay where they are, and nothing in the daily work changes because of it.
If this file and a playbook or `CLAUDE.md` disagree, those win. `studio_agent/test_agent.py` checks that every path here exists and that no tool or skill is missing.

**Use a tool only when a scene or a job needs it.** All tools in every video would make the videos look alike, which YouTube punishes.

## 1. Each channel keeps its own category, voice and plan
| Channel | Category | Narrator | Its own plan | Log |
|---|---|---|---|---|
| @explainerwithmr | science, space, "what if YOU" | owner's cloned voice | `channel-plan/DAILY_SOP.md`, `channel-plan/HOOK_SYSTEM.md`, `docs/EXPLAINERWITHMR_STYLE.md` | `research/explainerwithmr.md` |
| @ScaleScopeShort | size and speed comparisons | `bm_george` or on-screen text | `channels/ExplainX-T7P/CHANNEL_PLAN.md` on its branch `ccr-90c32d95-npd69c`, `docs/DAILY_ROADMAP.md` | `research/scalescope.md` |
| @NeonPulse2D | health and fitness facts, neon line art | `af_bella` | `channel-plan/neonpulse2d/PLAYBOOK.md` | `research/neonpulse2d.md` |
| Facebook Pages | science, wildlife; Page 4 = the finished Neon Short | owner's cloned voice | `reels/PLAYBOOK.md` and `reels/LOG.md` on branch `fb-reels-videos` | the same `reels/LOG.md` |

A chat may have a newer copy of its own plan on its own branch: that chat uses its newest copy. No chat makes, changes or re-times another channel's videos.

## 2. The way of one video, and where each step is written
| Step | Read / run |
|---|---|
| 1. Start | the list from `studio_agent/start_rules.py` (shown by itself), `CLAUDE.md`, the channel's plan, newest file in `research/risk/`, `research/stats/`, `python studio_agent/variety.py <channel>` |
| 2. Topic | `docs/DAILY_ROADMAP.md` (vidIQ), skill `viral-research`, 3 of 5 test in `studio_agent/strategy.py` |
| 3. Hook and story | `docs/HOOKS.md`, `docs/STORY.md`; where viewers left our last videos: `retention/` in the private repo `studio-private-reports` |
| 4. Facts | `studio_agent/fact_check.py` (a source for every number), sources checked, studies with `papers` (section 3), YouTube's rules in `docs/YPP_RULES.md` |
| 5. Voice | `studio_agent/narrator.py`, voice from `studio_agent/channels.json` |
| 6. Picture | `remotion/`, skill `remotion-best-practices`, and ONE extra from section 3 if a scene needs it |
| 7. Music and sound | `channel-plan/tools/explainer_music.py` or `night_studio/make_music.py` with a new seed, `channel-plan/tools/check_mix.py` |
| 8. Ending | `docs/CTA.md` |
| 9. Title, description, search | `studio_agent/content_rules.py`, `studio_agent/seo.py` |
| 10. Last look | `studio_agent/same_check.py` (same music or layout?), `studio_agent/ship_gate.py`, then `python .claude/skills/video-automation/scripts/preflight.py ready/<folder>` must say READY |
| 11. Upload | workflow "Upload Ready Video" (`.github/workflows/upload-ready.yml`): checks every rule again and refuses a video that fails |
| 12. After | log line in the channel's log; `studio_agent/decisions.py`, `studio_agent/retention.py`, `studio_agent/channel_stats.py` run every evening |

The whole way in one skill: `.claude/skills/video-automation/SKILL.md`.

## 3. Tools from GitHub that are set up
Licences and the reasons are in `OPEN_SOURCE_REPOS.md`. "Setup" means `sh .claude/skills/studio-tools/scripts/setup.sh <name>`, once per container.

| Need | Tool (repo) | Setup | How |
|---|---|---|---|
| The video itself | Remotion (`remotion-dev/remotion`) | `npm ci` in `remotion/` | skills `remotion-best-practices`, `remotion-captions`, `remotion-create`, `remotion-docs`, `remotion-elements`, `remotion-interactivity`, `remotion-license`, `remotion-maps`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `remotion-saas`, `remotion-studio`, `remotion-upgrade` |
| Icons | Fluent Emoji (`microsoft/fluentui-emoji`) | by itself | `night_studio/anim2d/icons.py` |
| Another film look | 99 flat looks (`lemomo-ai/lemo-opuscar`) | `scripts/setup.sh` of the skill | skill `film-styles` |
| A handmade 3D scene (clay, origami, voxel) | 630 looks (`petergpt/cpp-3d-styles`) | `scripts/setup_cpp.sh` of the skill | skill `film-styles` |
| Graph or equation | Manim (`ManimCommunity/manim`) | `manim` | skill `studio-tools` |
| A real 3D object | Blender `bpy`; on the laptop also Blender MCP (`ahujasid/mcp-for-blender`) | `blender` | skill `studio-tools` |
| Falling, stacking, crashing | Rapier (`pmndrs/react-three-rapier`) | with Remotion | `remotion/src/components/bakedPhysics.tsx` |
| Cuts on the beat | Librosa (`librosa/librosa`) | `librosa` | skill `studio-tools` |
| Pixel-art effects | PixelFX (`patch-gg/pixelfx`) | `pixelfx` | skill `studio-tools` |
| Camera moves, transitions | Video Shotcraft (`Vincentwei1021/video-shotcraft`) | `shotcraft` | skill `studio-tools` |
| Motion ideas | Cinetic (`Leonxlnx/cinetic`) | `cinetic` | skill `studio-tools` |
| Diagram layouts | Diagram Design (`cathrynlavery/diagram-design`) | `diagrams` | skill `studio-tools` |
| Sound effects | Earshot (`Leonxlnx/earshot`) | `earshot` | skill `studio-tools` |
| Rare sounds, AI music (owner asks) | Soundbox / Mirli (`mirli-ai/soundbox`) | `soundbox` (11 GB) | skill `studio-tools` |
| A sharper photo | Real-ESRGAN (`xinntao/Real-ESRGAN`) | `upscale` | skill `studio-tools` |
| The study behind a fact | Paper Lookup (`K-Dense-AI/scientific-agent-skills`) | `papers` | skill `studio-tools` |
| Is a new skill safe? | SkillSpector (`NVIDIA/SkillSpector`) | `skillscan` | skill `studio-tools` |
| Plain narrator voices | Kokoro (`hexgrad/kokoro`, `thewh1teagle/kokoro-onnx`) | by itself | `studio_agent/narrator.py` |
| Owner's voice and word check | Chatterbox, faster-whisper | `studio_agent/narrator.py` | `CLAUDE.md`, "Owner's voice" |
| Photos to AI clips (Kaggle GPU) | LTX-Video, Wan 2.1 / 2.2 | Kaggle notebook | `night_studio/animate_images.py` |
| Script helper of the daily agent | OmniRoute (`cheaper-inference/OmniRoute`) | optional | `docs/OMNIROUTE.md` |
| Meta Muse clips (account risk) | muse2api (`bynne2602/muse2api`) | optional, second account only | `studio_agent/muse_provider.py` |

## 4. Methods taken from repos (our own words and code)
| What | From | Where it lives |
|---|---|---|
| Winner study, risk check | `TubeLabHQ/youtube-research-skills` | skill `viral-research`, parts A and B |
| SHIP / FIX / KILL, retention check | `ravsau/youtuber-skills` | `studio_agent/ship_gate.py`, `viral-research` part C |
| Reviewer View | `enricpedro/factum-skills` | `studio_agent/reviewer_facts.py`, `viral-research` part D |
| Story after the hook | `artemnovitckii/content-skills`, `ThomasPraun/spoken-script`, `irslanilyas/content-marketing-playbook` | `docs/STORY.md`, `studio_agent/story_score.py` |

## 5. Looked at and left out
The list with reasons is in `OPEN_SOURCE_REPOS.md` (non-commercial licence, one-click mass videos, account risk, needs a server). Do not add one of them again without a new reason.

## 6. Adding something new
1. Licence allows commercial use? If not, stop.
2. A skill from outside: scan it with SkillSpector and read every HIGH line.
3. Put the setup in `setup.sh` or the right skill, one line in `OPEN_SOURCE_REPOS.md` and one line **here**. The test fails when a tool or skill is missing here.

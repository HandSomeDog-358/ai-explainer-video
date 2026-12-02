# ai-explainer-video

**把 AI 和软件话题，做成一条能直接发的科普短视频。**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-brightgreen.svg)](#环境要求)
[![Release](https://img.shields.io/github/v/release/HandSomeDog-358/ai-explainer-video?label=release)](https://github.com/HandSomeDog-358/ai-explainer-video/releases/latest)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](CONTRIBUTING.md)

一个 Agent Skill，也是一套可以直接跑的 Remotion 工程骨架。给一个 AI 工具、一个开源项目、一个 Agent 能力或一个技术概念，产出：**一条 1080p 成片 + 横竖两版封面 + 发布文案**。

画面全部由代码逐帧画出来——不依赖真人实拍，不依赖产品截图，不调用视频生成模型。

Built on [Remotion](https://remotion.dev) · [edge-tts](https://github.com/rany2/edge-tts) · ffmpeg

---

## 它做什么

技术科普的难点不在剪辑，在于**在 35 秒里说清一个问题，同时让每个数字都追得到出处**。这个 skill 把这件事拆成六个可检查的阶段：

| 阶段 | 产出 | 卡点 |
|---|---|---|
| 1 选品 | 2–3 个候选 + 素材评估 | 没有可引用的机制描述，直接淘汰 |
| 2 采集 | `facts.md`，每条事实带出处 | 每个数字追到 README / 文档 / 源码 / 实测 |
| 3 脚本 | 六段口播 + 时长 | 口播按 5 字/秒估算，超时窗就改稿 |
| 4 分镜 | 逐镜头转场分镜表 | 每个转场写到具体帧号 |
| 5 制作 | Remotion 工程 | 先出钩子和第一个演示站，再补其余四段 |
| 6 交付 | MP4 + 封面 + 发布文案 | 换一个没有上下文的 agent 做终检 |

## 它不做什么

- ❌ 不录屏、不贴产品截图、不用实拍素材
- ❌ 不调 Seedance / Runway / Sora 这类视频生成模型
- ❌ 不写长篇教程，不做需要现场装软件的 walkthrough

需要「真实屏幕」或「真人出镜」的选题，这个 skill 不适合——它只做**几何化、留白、逐帧可控**的动效讲解。

## 四类选题

六段骨架不变，变的是第 3–5 段**论证什么**、证据从哪来。

| 类型 | 核心问题 | 证据来源 |
|---|---|---|
| **开源项目** | 它解决什么问题、怎么做到的 | README 文字/图表重建 + API 字段 |
| **Agent Skill** | 给 AI 加了什么能力 | 使用前后对比重建 + skill 文档 |
| **AI Agent / APP** | 它能替你干什么 | 产品界面重建 + 官方演示描述 |
| **技术概念** | 为什么它这样表现 | 自绘示意图 + 代码 + 实测值 |

四类都**全部走代码重建**。截图只在采集阶段作设计参考，用来核对比例和文案，交付前丢掉，不进渲染。

## 一条 35 秒短片长什么样

```
0–5s      钩子      反常识结论，不出现项目名
5–10s     是什么    规模数字 + 一句话定位 + 界面重建
10–19.5s  演示      两站，讲清核心机制
19.5–24.5s 怎么用   一行安装命令 + 一句用法
24.5–30s  边界      2–3 条真实限制（不是免责声明）
30–35s    收尾      项目名 + 仓库 + 许可
```

时长按内容选：单功能/单对比 **25–35 秒**；带完整例子的概念 **40–55 秒**；多步推演或需要讲适用边界 **55–75 秒**。

---

## 安装

> 不想用 git？直接下载 [最新 Release](https://github.com/HandSomeDog-358/ai-explainer-video/releases/latest) 里的 `ai-explainer-video.zip`，解压后放进 skills 目录即可。

### 方式 A：作为 Agent Skill 使用（推荐）

直接 clone 到宿主的 skills 目录：

```bash
# WorkBuddy（用户级 / 项目级二选一）
git clone https://github.com/HandSomeDog-358/ai-explainer-video.git ~/.workbuddy/skills/ai-explainer-video
git clone https://github.com/HandSomeDog-358/ai-explainer-video.git <your-project>/.workbuddy/skills/ai-explainer-video

# Claude Code 等兼容 SKILL.md 的宿主
git clone https://github.com/HandSomeDog-358/ai-explainer-video.git ~/.claude/skills/ai-explainer-video
```

然后检查一次依赖（node / ffmpeg / python / edge-tts）：

```bash
bash ~/.workbuddy/skills/ai-explainer-video/scripts/preflight.sh
```

之后直接说「把 xx 做成视频 / 做个科普 / 出一期」，skill 会按 `SKILL.md` 的六阶段流程执行。

### 方式 B：只用 Remotion 骨架

不装 skill，只把 `assets/scaffold/` 当模板用。见下方快速开始。

## 快速开始

```bash
# 1 检查环境
bash scripts/preflight.sh

# 2 建工程（skill_dir = 本仓库的绝对路径）
mkdir my-episode && cd my-episode
cp -R "$skill_dir/assets/scaffold/." .
mkdir -p src/series
cp -R "$skill_dir/assets/series-kit/." src/series/
cp -R "$skill_dir/scripts" .
npm i

# 3 放素材
#    public/audio/sfx/   air-bed.mp3（必需，否则片尾静音）
#                      whoosh-light / kick-001 / typing-keys-dense

# 4 先在 facts.md 记出处，再在 src/story.ts 写全中文口播
python3 scripts/tts.py          # 生成 src/vo-timing.json（每句时长 + 词级时间戳）

# 5 渲染前预检，别靠肉眼
node scripts/check-copy.mjs "副标文案" --size=42 --width=820
node scripts/check-mix.mjs

# 6 预览 / 渲染
npm run dev
npm run render
```

`src/story.ts` 里全是 `<占位符>`。直接跑 `python3 scripts/tts.py` 会提示你先把口播写出来——这是故意的，占位符不允许被合成成音频。

想先看效果，不写任何文案：

```bash
npx remotion render src/index.ts ConceptDemo out/concept.mp4
```

四秒钟的原创中文知识图解，自带配音，问题留在画面上，命中的资料随口播移到答案下方。

## 产出物

```
<project>.mp4                    1920×1080 / 30fps / −16 LUFS
封面-EPxxx-<slug>-横版.png        1920×1080
封面-EPxxx-<slug>-竖版.png        1080×1440
PUBLISH-EPxxx.md                 标题候选 + 简介 + 首评
<ep>/NOTES.md                    素材来源 / 结构 / 踩坑 / 指标
```

音轨按两遍 `loudnorm` 归一到 −16 LUFS、真峰值 ≤ −1.5 dBTP、48 kHz，命令见 [`references/playbook.md`](references/playbook.md)。

## 目录结构

```
ai-explainer-video/
├── SKILL.md                     入口：六阶段流程与硬性约束
├── references/
│   ├── playbook.md              完整制作流程（三轨结构、渲染与响度命令）
│   ├── formats.md               四类选题的分镜差异、代码重建阶梯
│   ├── storyboard.md            分镜表模板（帧级）
│   ├── interface-story.md       界面类镜头的四层结构范例
│   ├── knowledge-story.md       六段知识选题样例脚本
│   ├── pitfalls.md              失效模式清单（按严重度排序）
│   ├── review.md                独立终检提示词与验收阈值
│   └── publish.md               各平台标题/简介规范
├── scripts/
│   ├── tts.py                   口播合成 + 词级时间戳导出
│   ├── read-story.mjs           从 story.ts 读取分镜数据
│   ├── check-copy.mjs           文案宽度、主角尺寸、停留帧预检
│   ├── check-mix.mjs            音效压人声、句间呼吸检查
│   ├── frame-check.mjs          字幕安全区与边缘像素检查
│   └── preflight.sh             依赖检查
├── assets/
│   ├── scaffold/                Remotion 工程骨架（六段 + 转场 + 图解组件）
│   └── series-kit/              封面模板（版式锁定）
├── CHANGELOG.md
├── CONTRIBUTING.md
└── LICENSE
```

## 三条硬规则

**① 字幕必须由口播驱动**

字幕另写一套文本，时间就永远对不上。这里只有一份事实源：

```
scripts/tts.py → vo-timing.json（每句时长 + 词级时间戳 + 原文）
                      ↓
                src/vo.ts（合并起播帧 → 字幕条）
                      ↓
              SubtitleBand（绝对帧，文案 = 口播原文）
```

词级时间戳是关键：一句里有两句话时，切点落在第二句**真正开口**的那一帧，不是按字数猜。

**② 画面上的每个数字都要能指到出处**

终端里编一个 `v2.4.1`、`added 214 packages`，比画面丑十倍地毁掉可信度。换成代码重建之后这条没有放松：重建的界面里每个字符串都是你的主张，不是项目的主张。

**③ 每个 beat 必须有一个「可见事件」**

可见事件 = 观众能看到的具体变化，且由动画组件实现——计数、状态翻转、描边、飞入。只有一个强调色的渐变、一张静态图加缓慢缩放，那是幻灯片，不是动效。

## 环境要求

| 依赖 | 版本 | 说明 |
|---|---|---|
| Node.js | ≥ 18 | Remotion 运行环境 |
| ffmpeg / ffprobe | 任意近期版本 | 响度归一、抽帧检查 |
| Python | ≥ 3.9 | 仅 `scripts/tts.py` 需要 |
| edge-tts | 最新 | `pip install edge-tts` |

路径不要硬编码，用环境变量覆盖：`FFMPEG=/path/to/ffmpeg`、`FFPROBE=/path/to/ffprobe`。

## 常见问题

**必须把要介绍的项目跑起来吗？**
不用。素材来自 README、官方文档、源码和实测值，画面由代码重建。但也因此，没有任何可引用机制描述的话题会在选品阶段被淘汰。

**概念类没有产品界面怎么办？**
自己画。要求更高：第 3 段必须有可见的状态变化（数值在动、请求在走、表格在填）。

**必须用 edge-tts 吗？**
不必。任何能输出「每句时长 + 原文」的 TTS 都可以，改 `scripts/tts.py` 即可，有时间戳更好。

**可以直接商用吗？**
工具链是 MIT。但 Remotion 本体**不是** MIT，见下方许可。

**中文以外的语言？**
流程通用，换 TTS voice 和文案即可。字幕切分规则（按句末标点）需要按目标语言调整。

## 贡献

欢迎 issue 和 PR。改 `scripts/`、`assets/scaffold/` 之前请先读 [CONTRIBUTING.md](CONTRIBUTING.md) —— 里面写了这个仓库的三条不变量（单一事实源、数字可溯源、纯代码渲染），违反其中任何一条的 PR 不会合并。

## 许可

**本仓库：MIT**，见 [LICENSE](LICENSE)。

**Remotion 本体不是 MIT。** 官方条款：个人、非营利组织、员工数 ≤3 的营利公司可免费使用；**更大的营利组织需要购买公司许可**。用本流程产出的视频若用于商业用途，请先确认 Remotion 当前条款。

**你介绍的项目、引用的文字、克隆的声音**各有各的许可——这部分本流程无法替你判断。

---

相关技能：Remotion 的 API 细节不在本仓库覆盖范围内，建议配合官方技能使用（`npx skills add remotion-dev/skills`）。本仓库不复制其内容——该仓库未声明许可证，且内容随 Remotion 版本演进。

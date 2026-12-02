# Changelog

本项目的所有重要变更都记录在这里。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 计划中

- `examples/`：2–3 期成品截图 + 对应源码，让人确认「做出来能长这样」
- GitHub Actions：PR 时校验 skill 结构与 `story.ts` 可解析
- 英文版 README

## [0.1.0] - 2026-12-02

首个公开版本。

### 新增

- `SKILL.md` 入口：六阶段流程（选品 → 采集 → 脚本 → 分镜 → 制作 → 交付）与十条硬性约束
- 四类选题（开源项目 / Agent Skill / AI Agent·APP / 技术概念）共用一套六段骨架
- `references/storyboard.md`：帧级转场分镜模板，先填表再写代码
- `references/formats.md`：代码重建阶梯（静态帧 → 交互重建）与四类选题的分镜差异
- `references/pitfalls.md`：按严重度排序的失效模式清单
- `references/review.md`：独立终检提示词与验收阈值
- `references/publish.md`：各平台标题与简介规范
- `assets/scaffold/`：可直接运行的 Remotion 骨架——六段镜头、转场、图解组件、三轨时间轴
- `assets/series-kit/`：版式锁定的封面模板（横竖两版）
- `scripts/tts.py`：口播合成 + 词级时间戳导出，超时窗直接报错
- `scripts/check-copy.mjs`：文案宽度、主角尺寸、停留帧预渲染预检
- `scripts/check-mix.mjs`：音效压人声、句间呼吸检查
- `scripts/frame-check.mjs`：字幕安全区与边缘像素检查
- `scripts/preflight.sh`：依赖探测，不假设任何本机路径

### 已知限制

- 以中文为先：字幕切分规则面向 CJK 句末标点
- 需要一个能输出「每句时长」的 TTS；词级时间戳可选但强烈建议
- 交付前的响度归一需要手动跑两遍 `loudnorm`（命令见 `references/playbook.md`）

# 贡献指南

感谢愿意改进这个 skill。它是一个流程约束型的仓库，**改的是「怎么保证不出错」，不是「多加几个组件」**。所以先看三条不变量，再动手。

## 三条不变量

任何 PR 违反其中一条都不会合并。

**1. 单一事实源。** 口播、字幕、音效时间不得各存一份。`src/story.ts` 是唯一的脚本定义，`vo-timing.json` 由 `scripts/tts.py` 生成，字幕由 `src/vo.ts` 从两者推导。不要新增第二张时间表、第二份文案。

**2. 数字必须可溯源。** 画面里出现的每个数字、每句界面文案，都要能在 `facts.md` 追到 README、文档、源码或一次实测。示例代码里请用 `<占位符>`，不要为了「看起来真实」编一个版本号。

**3. 纯代码渲染。** 最终画面里不允许出现真实截图、录屏或实拍素材。截图只能作采集阶段的设计参考，交付前丢弃。

## 报告问题

开 issue 时请带上：

- 你用的宿主与版本（WorkBuddy / Claude Code / 其他）
- Node、ffmpeg、edge-tts 的版本
- 复现步骤，以及**具体哪一步的哪个输出不对**
- 如果是渲染问题，附一帧静帧或 `out/` 下的文件名

## 提交 PR

```bash
git clone https://github.com/HandSomeDog-358/ai-explainer-video.git
cd ai-explainer-video
git checkout -b fix/mix-checker-breath-gap
```

提交前请本地跑一遍：

```bash
bash scripts/preflight.sh                          # 依赖齐全
cd assets/scaffold && npm i && npx tsc --noEmit     # 骨架类型检查
```

`scripts/` 下的 `.mjs` 和 `tts.py` 依赖工程内的 `typescript` 与 `src/story.ts`，
只在**复制到某期工程之后**才能运行——在仓库根目录直接跑会报找不到模块，这是设计如此。

改了 `scripts/*.mjs` 的，请说明输入与预期输出；改了 `assets/scaffold/` 的，请确认 `npx remotion studio` 能打开且不报错。

### 提交信息

用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：

```
fix(check-mix): 相邻句间隔阈值按 0.28s 判定
feat(scaffold): 增加擦除转场预设
docs(playbook): 补两遍 loudnorm 的第二步参数
```

### 文档改动

`references/*.md` 是给人读的，也是给 agent 读的。改的时候保持两件事：

- 每条规则可执行——写「第 42 帧落地、禁止回弹」，不写「让它自然一点」
- 同一个定义只写一次，其他地方引用，不复制

## 新增选题类型的标准

想加第五类选题（比如「硬件评测」），需要证明它**六段骨架确实不同**，而不是换个措辞。PR 里请给出：

1. 这一类的核心问题是什么
2. 第 3–5 段分别论证什么，证据从哪来
3. 一个填好的分镜表样例

只改文案、不改结构的，属于 `references/formats.md` 的补充，不是新类型。

## 许可

提交即表示你同意以 [MIT](LICENSE) 许可发布你的贡献。

注意本仓库依赖 Remotion，其许可**不是** MIT（个人、非营利、≤3 人公司免费；更大组织需商业许可）。引入新的第三方依赖时请确认许可兼容。

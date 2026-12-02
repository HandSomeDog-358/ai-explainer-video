# Publish Copy

Produce `PUBLISH-EPxxx.md` in the project root at delivery time. Do not leave titles and descriptions in the chat — they get lost.

## Titles: three, different angles

Never three rephrasings. Cover three motivations to click:

| Type | Pattern | Example |
|---|---|---|
| Contrast | "X, and yet Y" | 不读源码，也能重造 |
| Number | "N days, N stars, it…" | 18 天 3.6 万星，它把软件拆开给你看 |
| Capability | "Turn X into Y" | 把开发环境塞进手机 |

Hard limits:
- Master title **≤20 characters** (Xiaohongshu's ceiling — the strictest)
- Douyin: first **15 characters** must stand alone (the rest gets folded)
- Banned: 最 / 第一 / 唯一 / 免费 / 永久 / 官方 (unless the project is literally official)
- No adjective stacking ("超强" "炸裂" "神级")
- No promises the video doesn't keep

Test: send the title alone to someone who hasn't seen the video. They should be able to say roughly what it covers **and** feel a reason to click.

## Description: four parts

```
<one-line positioning, ≤30 chars>

🔗 github.com/<owner>/<repo>
⭐ <stars> (queried <date>) · <language> · <license>

What it does:
· <highlight 1>
· <highlight 2>
· <highlight 3>

⚠️ <one real limitation or risk>

#tag1 #tag2 #tag3 #tag4
```

Rules:
- Stars always carry a **query date** — data changes; a dated value can't be wrong
- **Never omit the boundary line.** It is the single biggest driver of comment-section tone
- 3–5 tags, mixing broad and specific (`#AI工具` + `#语音克隆`)
- The same sourcing rule applies here: no unmeasured claims about size or speed

## Platform notes

| Platform | Title cap | Notes |
|---|---|---|
| Xiaohongshu | **20 chars** | Strictest on clickbait; body can use emoji sections |
| Douyin | 55 chars | First 15 chars decide everything |
| Bilibili | 80 chars | Can carry a series prefix |
| WeChat article | 64 chars | Can be more narrative |

Write to the 20-char master title, then extend for the longer platforms.

## Layout variants

Provide two:
- **Universal** — plain text, works on Bilibili / Douyin / WeChat
- **Xiaohongshu** — short lines, emoji markers, more whitespace

## Example output

A filled-in example. The project below is fictional — copy the structure, then
replace every number and link with values you sourced for your own episode.

```markdown
# EP.001 · 示例项目

## Titles
A · 不联网也能用的检索库            (contrast — recommended)
B · 2.4 万星，一个本地索引           (number)
C · 给离线设备加一层记忆             (capability)

## Description
一个跑在本地的检索库，断网也查得到资料。

🔗 github.com/owner/repo
⭐ 24,310（YYYY-MM-DD 查询）· TypeScript · MIT

它解决的事：
· 文档切片后建索引，全程不出本机
· 一条命令接入现有 Node 服务
· 10 万条记录检索在 50ms 内返回

⚠️ 只支持中文与英文分词；其他语种需要自己接分词器。

#AI工具 #GitHub开源 #本地检索
```

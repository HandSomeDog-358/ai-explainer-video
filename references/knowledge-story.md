# 六段样例 · 模型为何会编答案

在 `src/story.ts` 中替换现有的 `export const STORY: Story = …`，
保留通用类型和其他导出。生成全中文口播后运行 `npm run render`，
横竖封面分别使用 `CoverH` 和 `CoverV`。

本例的图书、馆藏楼层和模型回答都是演示设定。关于模型生成虚假信息的机制与边界，见 [NIST 生成式人工智能风险报告，第 2.2 节](https://nvlpubs.nist.gov/nistpubs/AI/NIST.AI.600-1.pdf)。

```ts
export const STORY: Story = {
  cover: {"episode": "样片","title": "模型为何","titleAccent": "会编答案","subtitle": "用一张馆藏卡看懂模型幻觉","visual": "这本书在几楼？"},
  shots: [
    {
      key: "hook", dur: 133, hold: 30,
      visual: {"kind": "statement","title": "这本书在几楼？", "symbol": "question","detail": "模型说在三楼。"},
      vo: [
        {"key": "hook","text": "问模型这本书在几楼，|它说在三楼。","in": 6},
      ],
    },
    {
      key: "what", dur: 155, hold: 30,
      visual: {"kind": "cards","title": "说得顺，也可能说错","cards": [{"label": "模型猜的","text": "三楼"},{"label": "馆藏写的","text": "二楼"}]},
      vo: [
        {"key": "what","text": "它在预测接下来怎么说。|说得顺，也可能说错。","in": 6},
      ],
    },
    {
      key: "demo", dur: 238, hold: 30, enter: "slide-left",
      visual: {"kind": "retrieval","question": "这本书在几楼？","sources": ["借阅规则","馆藏目录","开放时间"],"match": 1,"evidence": "《纸上地图》在二楼。","answer": "这本书在二楼。","searchCue": "demo1","answerCue": "demo2"},
      vo: [
        {"key": "demo1","text": "先查馆藏，|在目录里找到这本书。","in": 10},
        {"key": "demo2","text": "再把这条资料交给模型，|让它根据原文回答。","in": 117},
      ],
    },
    {
      key: "usage", dur: 132, hold: 30, enter: "slide-left",
      visual: {"kind": "statement","title": "把答案和原文对一遍","detail": "目录明确写着二楼。"},
      vo: [
        {"key": "usage","text": "最后对照原文。|目录明确写着二楼。","in": 10},
      ],
    },
    {
      key: "limit", dur: 164, hold: 30,
      visual: {"kind": "cards","title": "资料也可能出错","cards": [{"label": "查到了", "symbol": "check","text": "先确认版本"},{"label": "没查到", "symbol": "warning","text": "说明证据不足"}]},
      vo: [
        {"key": "limit","text": "目录也可能过期。|查不到时，就说明证据不足。","in": 8},
      ],
    },
    {
      key: "outro", dur: 133, hold: 30,
      visual: {"kind": "statement","title": "这条答案，依据是什么？","detail": "先找资料，再核对原文。"},
      vo: [
        {"key": "outro","text": "下次看见一个答案，|先问它的依据在哪。","in": 7},
      ],
    },
  ],
};
```

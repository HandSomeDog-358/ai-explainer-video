// 示例配色 · 深色产品风（深紫黑底 + 蓝强调 + 粉紫辅助）
// 换期只改这里：一个主强调色 + 一个次强调色就够，其余保持中性。
export const T = {
  bg: '#0F0D14',
  bg2: '#161320',
  card: '#1A1722',
  cardHi: '#221D2E',
  line: '#2E2938',
  ink: '#F0EDF5',
  ink70: '#9A94A8',
  muted: '#6B6478',
  // 主强调：Synthesize 按钮蓝
  accent: '#4A7CFF',
  accentHi: '#7BA0FF',
  // 次强调：波形粉紫
  wave: '#E879F9',
  wave2: '#C77DFF',
  // 状态
  green: '#3DDC97',
  amber: '#FFB84D',
  red: '#FF6B6B',
} as const;

export const FONT = `-apple-system, "PingFang SC", "Helvetica Neue", "Microsoft YaHei", Arial, sans-serif`;
export const MONO = `"SF Mono", "JetBrains Mono", Menlo, "Fira Code", monospace`;
export const EASE = [0.22, 0.61, 0.24, 1] as const;

export const EP = 'EP.001';

// 暖白知识图解。深青标记当前步骤。
export const CONCEPT = {
  paper: '#F6F3EB', ink: '#172724', active: '#006B63', tint: '#D6EBDF',
  secondary: '#51635D', rule: '#CFCFC2', surface: '#FFFDFA',
} as const;

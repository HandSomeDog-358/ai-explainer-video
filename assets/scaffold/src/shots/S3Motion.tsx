import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { Arrow, Node, Readout } from '../components/diagram';
import { Burst, CameraPush, Drawer, Stream } from '../components/motion';
import { Frame } from '../components/ui';
import { FONT, MONO, T } from '../tokens';

/**
 * Template for a MOTION-led beat.
 *
 * Shows how to combine spatial primitives so the frame keeps moving:
 *   camera push  → keeps a flat layout from feeling like a slide
 *   stream       → packets travelling along the request path
 *   burst        → one event fanning out into many
 *   drawer       → detail arriving on demand
 *
 * Replace the story, keep the layering order:
 *   background → path → packets → nodes → drawer → spotlight
 */

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const seg = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

export const S3Motion: React.FC = () => {
  const f = useCurrentFrame();

  const push = seg(f, 0, 142);
  const streamOn = seg(f, 18, 40);
  const burstOn = seg(f, 34, 64);
  const drawerOn = seg(f, 86, 104);

  const hitRate = Math.round(interpolate(f, [40, 78], [0, 92], clamp));

  return (
    <Frame tag="03 / 06">
      {/* 标题在镜头之外：推近只作用于图表，文字位置保持稳定 */}
      <div style={{ position: 'absolute', left: 76, top: 146 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: '0.2em', color: T.muted }}>
          WHAT HAPPENS ON A CACHE HIT
        </div>
        <div style={{ marginTop: 12, fontSize: 48, fontWeight: 800, color: T.ink, fontFamily: FONT }}>
          大部分请求，根本没到你服务器
        </div>
      </div>

      {/* 镜头推近图表，焦点放在链路中段 */}
      <CameraPush progress={push} from={1} to={1.12} origin="48% 52%" drift={[0, 0]}>
        {/* 请求路径 */}
        <Arrow from={[300, 420]} to={[700, 420]} progress={streamOn} />
        <Arrow from={[960, 420]} to={[1170, 420]} progress={seg(f, 56, 76)} label="miss" dashed />

        {/* 流动的包 */}
        {streamOn > 0.4 ? (
          <Stream
            path={[
              [300, 420],
              [700, 420],
              [960, 420],
              [1170, 420],
            ]}
            progress={seg(f, 30, 120)}
            count={4}
            color={T.accent}
          />
        ) : null}

        {/* 三个节点 */}
        <Node x={180} y={386} w={120} h={68} label="浏览器" sub="client" progress={seg(f, 8, 24)} state="done" />
        <Node x={700} y={370} w={260} h={100} label="CDN 边缘" sub="edge cache" progress={seg(f, 24, 42)} state={burstOn > 0.5 ? 'active' : 'idle'} />
        <Node x={1170} y={386} w={140} h={68} label="源站" sub="origin" progress={seg(f, 56, 72)} state="warn" />

        {/* 命中时向四周散发 —— 一个请求命中，很多用户受益 */}
        {burstOn > 0 ? (
          <Burst cx={830} cy={420} progress={burstOn} count={22} radius={200} color={T.green} dot={5} />
        ) : null}

        {/* 命中率读数（会变的数字） */}
        <Readout
          x={700}
          y={540}
          label="CACHE HIT RATE"
          value={`${hitRate}%`}
          accent={hitRate > 60 ? T.green : T.amber}
          progress={seg(f, 36, 54)}
        />
      </CameraPush>

      {/* 抽屉在推近之外，避免被镜头缩放影响可读性 */}
      <Drawer open={drawerOn} side="right" width={520} title="WHY IT WORKS" accent={T.green}>
        <div style={{ fontSize: 27, color: T.ink, lineHeight: 1.6 }}>
          热点内容被复制到离用户最近的节点
        </div>
        <div style={{ marginTop: 18, fontSize: 22, color: T.ink70, lineHeight: 1.6 }}>
          命中就直接返回，只有未命中的那部分才回源。
        </div>
        <div
          style={{
            marginTop: 26,
            padding: '14px 18px',
            borderRadius: 10,
            background: `${T.green}14`,
            border: `1px solid ${T.green}55`,
            fontFamily: MONO,
            fontSize: 20,
            color: T.green,
          }}
        >
          origin load ↓  ≈  hit rate
        </div>
      </Drawer>
    </Frame>
  );
};

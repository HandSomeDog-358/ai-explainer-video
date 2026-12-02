import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Series } from './components/transition';
import { S1Hook } from './shots/S1Hook';
import { S2What } from './shots/S2What';
import { S3Demo } from './shots/S3Demo';
import { S4Usage } from './shots/S4Usage';
import { S5Limit } from './shots/S5Limit';
import { S6Outro } from './shots/S6Outro';
import { SubtitleBand } from './components/Caption';
import { KnowledgeShot } from './shots/KnowledgeShot';
import { SfxTrack } from './audio/Sfx';
import { VO_LIST } from './vo';
import { STORY, type Shot } from './story';
import { TIMELINE, TOTAL_FRAMES } from './timeline';
import { T } from './tokens';

/** story.ts holds keys only — components are mapped here to avoid a cycle. */
const COMPS: Record<string, React.FC> = {
  hook: S1Hook,
  what: S2What,
  demo: S3Demo,
  usage: S4Usage,
  limit: S5Limit,
  outro: S6Outro,
};

const shotComponent = (shot: Shot): React.FC => {
  const visual = shot.visual;
  if (!visual) return COMPS[shot.key];
  return () => <KnowledgeShot visual={visual} shotStart={TIMELINE.starts[shot.key]} />;
};
const RENDER_STORY = STORY.shots.map((shot) => ({ ...shot, Comp: shotComponent(shot) }));

export const Promo: React.FC<{ vo?: boolean }> = ({ vo = true }) => {
  const f = useCurrentFrame();
  const activeShot = STORY.shots.filter((shot) => TIMELINE.starts[shot.key] <= f).at(-1);
  return (
    <AbsoluteFill style={{ background: T.bg }}>
      {/* Ambient bed: prevents a dead-silent tail after the last line. */}
      {STORY.bed && <Audio
        src={staticFile(`audio/sfx/${STORY.bed.src}.mp3`)}
        loop
        volume={(f) =>
          interpolate(
            f,
            [0, 24, TOTAL_FRAMES - 24, TOTAL_FRAMES],
            [0, STORY.bed?.vol ?? 0, STORY.bed?.vol ?? 0, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          )
        }
      />}
      <SfxTrack />

      {vo
        ? VO_LIST.map((v) => (
            <Sequence key={v.key} from={v.from} durationInFrames={TOTAL_FRAMES - v.from}>
              <Audio src={staticFile(v.src)} volume={0.92} />
            </Sequence>
          ))
        : null}

      <Series story={RENDER_STORY} />

      {/* Subtitles last so they sit above every beat */}
      <SubtitleBand paper={Boolean(activeShot?.visual)} />
    </AbsoluteFill>
  );
};

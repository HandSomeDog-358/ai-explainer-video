import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { TIMELINE } from '../timeline';

/**
 * Rhythm track, resolved by the story.
 *
 * Cues are declared in shot-relative frames; the timeline turns them into
 * absolute frames and subtracts each sample's peak latency so the transient
 * lands on the beat you asked for. Nothing here is hard-coded to a timestamp.
 */
export const SfxTrack: React.FC = () => (
  <>
    {TIMELINE.sfx.map((s, i) => (
      <Sequence key={`${s.src}-${i}`} from={s.from} durationInFrames={s.dur} name={`SFX ${s.note}`}>
        <Audio src={staticFile(`audio/sfx/${s.src}.mp3`)} volume={s.vol} />
      </Sequence>
    ))}
  </>
);

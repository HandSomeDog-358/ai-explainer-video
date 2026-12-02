import { AbsoluteFill, Composition } from 'remotion';
import { Promo } from './Promo';
import { SubtitleBand } from './components/Caption';
import { Cover } from './Cover';
import { CONCEPT_PREVIEW } from './story';
import { ConceptDemo } from './shots/S3Concept';
import { S3Motion } from './shots/S3Motion';
import { TransitionDemo, TRANSITION_STORY } from './shots/TransitionDemo';
import { buildTimeline, TOTAL_FRAMES } from './timeline';

const CaptionMask = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <SubtitleBand mask />
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Composition
      id="Promo"
      component={Promo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ vo: true }}
    />
    <Composition id="CaptionMask" component={CaptionMask} durationInFrames={TOTAL_FRAMES}
      fps={30} width={1920} height={1080} />
    <Composition id="CoverH" component={Cover} durationInFrames={1} fps={30}
      width={1920} height={1080} defaultProps={{ variant: 'h' }} />
    <Composition id="CoverV" component={Cover} durationInFrames={1} fps={30}
      width={1080} height={1440} defaultProps={{ variant: 'v' }} />
    {/* Explanatory beat preview — open this in the Studio to see diagram primitives in action */}
    <Composition id="ConceptDemo" component={ConceptDemo} durationInFrames={CONCEPT_PREVIEW.duration} fps={30}
      width={1920} height={1080} />
    {/* Motion beat preview — camera push, stream, burst, drawer in one frame */}
    <Composition id="MotionDemo" component={S3Motion} durationInFrames={142} fps={30}
      width={1920} height={1080} />
    {/* Transition sampler — timeline is computed, not guessed */}
    <Composition
      id="TransitionDemo"
      component={TransitionDemo}
      durationInFrames={buildTimeline({ shots: TRANSITION_STORY }, 'transition').total}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);

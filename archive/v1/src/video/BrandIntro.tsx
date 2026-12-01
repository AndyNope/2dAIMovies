import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type BrandIntroProps = {
  title: string;
  subtitle: string;
  logoFile: string;
  musicFile: string | null;
};

export const BrandIntro: React.FC<BrandIntroProps> = ({
  title,
  subtitle,
  logoFile,
  musicFile,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const reveal = spring({frame: frame - 12, fps, config: {damping: 20}});
  const fade = interpolate(frame, [0, 18, 282, 300], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f7f5f2',
        color: '#08080f',
        fontFamily: 'Arial, Helvetica, sans-serif',
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 82% 18%, rgba(223, 36, 84, 0.13), transparent 38%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 720,
          height: 720,
          border: '1px solid rgba(8, 8, 15, 0.08)',
          borderRadius: '50%',
          right: -210,
          top: 180,
          transform: `scale(${0.82 + reveal * 0.18})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 520,
          height: 520,
          border: '1px solid rgba(8, 8, 15, 0.08)',
          borderRadius: '50%',
          right: -110,
          top: 280,
          transform: `scale(${0.82 + reveal * 0.18})`,
        }}
      />
      <Sequence from={0} durationInFrames={300}>
        <div
          style={{
            position: 'absolute',
            left: 150,
            top: 120,
            opacity: fade,
            transform: `translateY(${(1 - reveal) * 28}px)`,
          }}
        >
          <Img src={staticFile(logoFile)} style={{width: 390, height: 'auto'}} />
        </div>
        <main
          style={{
            position: 'absolute',
            left: 150,
            right: 180,
            top: 390,
            opacity: fade,
            transform: `translateY(${(1 - reveal) * 36}px)`,
          }}
        >
          <div
            style={{
              width: 82,
              height: 7,
              marginBottom: 38,
              backgroundColor: '#df2454',
              transform: `scaleX(${reveal})`,
              transformOrigin: 'left center',
            }}
          />
          <h1
            style={{
              maxWidth: 1320,
              margin: 0,
              fontSize: 106,
              fontWeight: 700,
              letterSpacing: '-0.055em',
              lineHeight: 1.02,
            }}
          >
            {title}
          </h1>
          <p
            style={{
              marginTop: 32,
              color: '#55545b',
              fontSize: 34,
              letterSpacing: '0.01em',
            }}
          >
            {subtitle}
          </p>
        </main>
        <div
          style={{
            position: 'absolute',
            left: 150,
            right: 150,
            bottom: 86,
            display: 'flex',
            justifyContent: 'space-between',
            color: '#77767d',
            fontSize: 19,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          <span>UNQ · Video Studio</span>
          <span>01 / 01</span>
        </div>
      </Sequence>
      {musicFile ? (
        <Audio src={staticFile(musicFile)} volume={0.22} />
      ) : null}
    </AbsoluteFill>
  );
};

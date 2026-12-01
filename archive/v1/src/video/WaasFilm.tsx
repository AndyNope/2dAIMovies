import type {CSSProperties, ReactNode} from 'react';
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
import timingJson from './narration-timing.json';

type SceneId =
  | 'opening'
  | 'shop'
  | 'delivery'
  | 'unboxing'
  | 'autopilot'
  | 'operations'
  | 'closing'
  | 'end-card';

type NarrationTiming = {
  fps: number;
  scenes: Array<{id: SceneId; from: number; duration: number}>;
  audio: Array<{file: string; from: number; duration: number}>;
};

const timeline = timingJson as NarrationTiming;

export type WaasFilmProps = {
  logoFile: string;
  musicFile: string;
  musicVolume: number;
  visualStyle: 'motion' | '2d';
};

const colors = {
  ink: '#0e1021',
  pink: '#df2454',
  white: '#f5f4f8',
  muted: '#b8b8c5',
  green: '#68d7b1',
};

const titleStyle = {
  margin: '18px 0 0',
  color: colors.white,
  fontSize: 67,
  fontWeight: 700,
  letterSpacing: '-0.045em',
  lineHeight: 1.06,
} as const;

const bodyStyle = {
  maxWidth: 610,
  marginTop: 24,
  color: colors.muted,
  fontSize: 27,
  lineHeight: 1.45,
} as const;

export const WaasFilm: React.FC<WaasFilmProps> = ({
  logoFile,
  musicFile,
  musicVolume,
  visualStyle,
}) => {
  const frame = useCurrentFrame();
  const duration = timeline.scenes[timeline.scenes.length - 1].from +
    timeline.scenes[timeline.scenes.length - 1].duration;
  const scene = timeline.scenes.find(
    (item) => frame >= item.from && frame < item.from + item.duration,
  );
  const sceneFrame = scene ? frame - scene.from : 0;
  const {fps} = useVideoConfig();
  const fadeIn = interpolate(sceneFrame, [0, 15], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = scene
    ? interpolate(
        sceneFrame,
        [scene.duration - 15, scene.duration],
        [1, 0],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        },
      )
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.ink,
        color: colors.white,
        fontFamily: 'Arial, Helvetica, sans-serif',
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 82% 18%, rgba(223, 36, 84, 0.2), transparent 34%), radial-gradient(ellipse at 6% 90%, rgba(66, 75, 141, 0.2), transparent 36%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          right: -400,
          top: 130,
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '50%',
          transform: `scale(${0.96 + Math.sin(frame / fps) * 0.025})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 650,
          height: 650,
          right: -275,
          top: 255,
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '50%',
        }}
      />
      {timeline.audio.map((clip) => (
        <Sequence
          key={clip.file}
          from={clip.from}
          durationInFrames={clip.duration}
        >
          <Audio src={staticFile(`audio/${clip.file}`)} volume={0.85} />
        </Sequence>
      ))}
      {scene ? (
        <AbsoluteFill style={{opacity: Math.min(fadeIn, fadeOut)}}>
          <SceneContent
            id={scene.id}
            frame={sceneFrame}
            duration={scene.duration}
            logoFile={logoFile}
            visualStyle={visualStyle}
          />
        </AbsoluteFill>
      ) : null}
      <Audio
        src={staticFile(musicFile)}
        volume={(audioFrame) =>
          interpolate(
            audioFrame,
            [0, 60, duration - 75, duration],
            [0, musicVolume, musicVolume, 0],
            {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
          )
        }
      />
    </AbsoluteFill>
  );
};

function SceneContent({
  id,
  frame,
  duration,
  logoFile,
  visualStyle,
}: {
  id: SceneId;
  frame: number;
  duration: number;
  logoFile: string;
  visualStyle: 'motion' | '2d';
}) {
  if (visualStyle === '2d') {
    return (
      <IllustratedSceneContent
        id={id}
        frame={frame}
        duration={duration}
        logoFile={logoFile}
      />
    );
  }

  if (id === 'opening') {
    const reveal = spring({frame: frame - 8, fps: 30, config: {damping: 20}});
    return (
      <>
        <BrandHeader logoFile={logoFile} />
        <div style={{position: 'absolute', left: 150, top: 330, width: 850}}>
          <Eyebrow>WORKPLACE AS A SERVICE</Eyebrow>
          <h1 style={{...titleStyle, fontSize: 86, marginTop: 28}}>
            Der Arbeitsplatz,<br />
            der einfach läuft.
          </h1>
          <p style={{...bodyStyle, marginTop: 30}}>
            Von der Bestellung bis zum laufenden Betrieb – aus einer Hand.
          </p>
        </div>
        <OpeningOrbit reveal={reveal} />
        <SceneFooter label="Einfach. Persönlich. Betreut." />
      </>
    );
  }

  if (id === 'shop') {
    return (
      <SceneFrame
        logoFile={logoFile}
        frame={frame}
        duration={duration}
        kicker="01 · BESTELLEN"
        title="Der passende Arbeitsplatz – mit wenigen Klicks."
        body="Im UNQ-Shop wählt der Kunde sein Gerät und bestellt es ganz einfach online."
      >
        <ShopVisual frame={frame} />
      </SceneFrame>
    );
  }

  if (id === 'delivery') {
    return (
      <SceneFrame
        logoFile={logoFile}
        frame={frame}
        duration={duration}
        kicker="02 · LIEFERN"
        title="Vorkonfiguriert. Direkt zum Kunden."
        body="Der UNQ-Lieferwagen bringt die vorbereitete Hardware direkt an den Arbeitsplatz."
      >
        <TruckVisual frame={frame} duration={duration} />
      </SceneFrame>
    );
  }

  if (id === 'unboxing') {
    return (
      <SceneFrame
        logoFile={logoFile}
        frame={frame}
        duration={duration}
        kicker="03 · AUSPACKEN"
        title="Auspacken. Einschalten."
        body="Alles ist vorbereitet – der Kunde kann direkt loslegen."
      >
        <UnboxingVisual frame={frame} />
      </SceneFrame>
    );
  }

  if (id === 'autopilot') {
    return (
      <SceneFrame
        logoFile={logoFile}
        frame={frame}
        duration={duration}
        kicker="04 · BEREITSTELLEN"
        title="Windows Autopilot richtet alles ein."
        body="Beim ersten Start werden Apps, Einstellungen und Sicherheitsrichtlinien automatisch eingerichtet."
      >
        <AutopilotVisual frame={frame} duration={duration} />
      </SceneFrame>
    );
  }

  if (id === 'operations') {
    return (
      <SceneFrame
        logoFile={logoFile}
        frame={frame}
        duration={duration}
        kicker="05 · BETREIBEN"
        title="Und danach? Wir bleiben dran."
        body="UNQ übernimmt Betrieb, Updates und Support – sicher und zuverlässig, jeden Tag."
      >
        <OperationsVisual frame={frame} />
      </SceneFrame>
    );
  }

  if (id === 'closing') {
    return (
      <SceneFrame
        logoFile={logoFile}
        frame={frame}
        duration={duration}
        kicker="WORKPLACE AS A SERVICE"
        title="Einfach bestellt. Schnell einsatzbereit."
        body="Der moderne Arbeitsplatz – geliefert und betreut von UNQ."
      >
        <ClosingVisual frame={frame} />
      </SceneFrame>
    );
  }

  return <EndCard frame={frame} />;
}

function IllustratedSceneContent({
  id,
  frame,
  duration,
  logoFile,
}: {
  id: SceneId;
  frame: number;
  duration: number;
  logoFile: string;
}) {
  if (id === 'end-card') {
    return <EndCard frame={frame} />;
  }

  const content = {
    opening: {
      kicker: 'WORKPLACE AS A SERVICE',
      title: 'Arbeiten, wo das Leben stattfindet.',
      body: 'Der passende Arbeitsplatz – eingerichtet und betreut von UNQ.',
      visual: <HomeOfficeIllustration frame={frame} />,
    },
    shop: {
      kicker: '01 · AUSWÄHLEN',
      title: 'Der passende Arbeitsplatz – ganz einfach online.',
      body: 'Im UNQ-Shop wählt der Kunde sein Gerät und bestellt es bequem von zu Hause.',
      visual: <HomeOfficeIllustration frame={frame} showOrder />,
    },
    delivery: {
      kicker: '02 · LIEFERN',
      title: 'Vorkonfiguriert bis vor die Tür.',
      body: 'Der UNQ-Lieferwagen bringt das Gerät direkt nach Hause oder ins Büro.',
      visual: <DeliveryIllustration frame={frame} duration={duration} />,
    },
    unboxing: {
      kicker: '03 · AUSPACKEN',
      title: 'Ankommen. Auspacken. Loslegen.',
      body: 'Der Arbeitsplatz ist bereit – ohne komplizierte Einrichtung.',
      visual: <UnboxingIllustration frame={frame} />,
    },
    autopilot: {
      kicker: '04 · EINRICHTEN',
      title: 'Windows Autopilot übernimmt.',
      body: 'Beim ersten Start werden Apps, Konten und Richtlinien automatisch eingerichtet.',
      visual: <AutopilotIllustration frame={frame} duration={duration} />,
    },
    operations: {
      kicker: '05 · BETREIBEN',
      title: 'UNQ bleibt an deiner Seite.',
      body: 'Updates, Geräteverwaltung und persönlicher Support – zuverlässig im Hintergrund.',
      visual: <SupportIllustration frame={frame} />,
    },
    closing: {
      kicker: 'WORKPLACE AS A SERVICE',
      title: 'Ein Arbeitsplatz, der einfach läuft.',
      body: 'Bestellt, geliefert, eingerichtet und dauerhaft betreut.',
      visual: <WorkplaceIllustration frame={frame} />,
    },
  }[id];

  return (
    <SceneFrame
      logoFile={logoFile}
      frame={frame}
      duration={duration}
      kicker={content.kicker}
      title={content.title}
      body={content.body}
    >
      {content.visual}
    </SceneFrame>
  );
}

function IllustrationCanvas({
  children,
  background,
}: {
  children: ReactNode;
  background: string;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: '18px 0 4px',
        overflow: 'hidden',
        border: '1px solid rgba(14,16,33,0.12)',
        borderRadius: 28,
        background,
        boxShadow: '0 28px 75px rgba(0,0,0,0.24)',
      }}
    >
      {children}
    </div>
  );
}

function PersonSvg({
  style,
  shirt = '#df2454',
  hair = '#49382f',
  skin = '#e8b28e',
  sitting = false,
  headset = false,
}: {
  style?: CSSProperties;
  shirt?: string;
  hair?: string;
  skin?: string;
  sitting?: boolean;
  headset?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 220 360"
      style={{position: 'absolute', width: 190, height: 310, ...style}}
      aria-hidden="true"
    >
      <path
        d={sitting ? 'M83 250 L75 305 L142 305 L145 263' : 'M88 238 L75 337 M133 238 L147 337'}
        fill="none"
        stroke="#34334a"
        strokeWidth="25"
        strokeLinecap="round"
      />
      <path
        d="M70 329 L48 341 M147 329 L169 341"
        fill="none"
        stroke="#29283d"
        strokeWidth="21"
        strokeLinecap="round"
      />
      <path
        d="M80 132 Q110 118 140 132 L154 236 Q111 260 65 236 Z"
        fill={shirt}
      />
      <path
        d={sitting ? 'M72 153 L45 206 L93 220' : 'M76 151 L49 228 L72 241'}
        fill="none"
        stroke={shirt}
        strokeWidth="25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={sitting ? 'M145 153 L177 199 L146 215' : 'M143 151 L172 222 L153 238'}
        fill="none"
        stroke={shirt}
        strokeWidth="25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="49" cy="228" r="13" fill={skin} />
      <circle cx="153" cy="238" r="13" fill={skin} />
      <rect x="98" y="106" width="25" height="38" rx="10" fill={skin} />
      <circle cx="110" cy="73" r="43" fill={skin} />
      <path
        d="M68 74 Q65 21 112 26 Q155 28 154 78 L141 62 Q116 73 83 59 Z"
        fill={hair}
      />
      <path d="M84 82 Q91 88 98 82 M121 82 Q128 88 135 82" fill="none" stroke="#483129" strokeWidth="4" strokeLinecap="round" />
      <path d="M99 100 Q110 108 122 99" fill="none" stroke="#a95755" strokeWidth="4" strokeLinecap="round" />
      {headset ? (
        <>
          <path d="M68 76 Q64 34 110 31 Q157 35 153 77" fill="none" stroke="#3b3d55" strokeWidth="8" />
          <circle cx="69" cy="78" r="9" fill="#3b3d55" />
          <path d="M68 86 L68 104 L83 104" fill="none" stroke="#3b3d55" strokeWidth="5" strokeLinecap="round" />
          <circle cx="86" cy="104" r="5" fill="#df2454" />
        </>
      ) : null}
    </svg>
  );
}

function HomeOfficeIllustration({
  frame,
  showOrder = false,
}: {
  frame: number;
  showOrder?: boolean;
}) {
  const reveal = spring({frame: frame - 9, fps: 30, config: {damping: 18}});
  return (
    <IllustrationCanvas background="#e9e3d8">
      <div style={{position: 'absolute', inset: '0 0 82px', background: '#d9e9eb'}} />
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: 38,
          width: 260,
          height: 185,
          border: '12px solid #fffaf0',
          borderRadius: 8,
          background:
            'linear-gradient(180deg, #a8d1d9 0 62%, #b4c89e 62% 100%)',
          boxShadow: '0 8px 20px rgba(36,48,54,0.12)',
        }}
      >
        <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 7, background: '#fffaf0'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: '54%', height: 7, background: '#fffaf0'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 82, background: '#c6a889'}} />
      <div
        style={{
          position: 'absolute',
          left: 300,
          right: 42,
          top: 317,
          height: 20,
          borderRadius: 10,
          background: '#8b634b',
        }}
      />
      <div style={{position: 'absolute', left: 335, top: 335, width: 13, height: 140, background: '#75513f'}} />
      <div style={{position: 'absolute', right: 79, top: 335, width: 13, height: 140, background: '#75513f'}} />
      <PersonSvg
        sitting
        style={{
          left: 60,
          top: 192,
          transform: `translateY(${(1 - reveal) * 18}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 365,
          top: 226,
          width: 190,
          height: 86,
          padding: 8,
          borderRadius: '12px 12px 4px 4px',
          background: '#38384d',
        }}
      >
        <div
          style={{
            height: '100%',
            borderRadius: 6,
            background:
              'linear-gradient(140deg, #424a76, #7c6d9c 65%, #df2454)',
          }}
        />
      </div>
      <div style={{position: 'absolute', left: 349, top: 311, width: 222, height: 12, borderRadius: '3px 3px 10px 10px', background: '#b7bdc8'}} />
      <div style={{position: 'absolute', right: 31, bottom: 78, width: 50, height: 113, borderRadius: '50% 50% 4px 4px', background: '#70977d'}} />
      {[0, 1, 2].map((leaf) => (
        <div
          key={leaf}
          style={{
            position: 'absolute',
            right: 15 + leaf * 14,
            bottom: 158 + (leaf % 2) * 23,
            width: 37,
            height: 58,
            borderRadius: '80% 10% 80% 10%',
            background: leaf % 2 ? '#719b7f' : '#8aac8d',
            transform: `rotate(${leaf * 18 - 24}deg)`,
          }}
        />
      ))}
      {showOrder ? (
        <div
          style={{
            position: 'absolute',
            right: 26,
            top: 38,
            width: 220,
            padding: 18,
            color: '#22243b',
            borderRadius: 17,
            background: '#fff',
            boxShadow: '0 14px 35px rgba(35,42,55,0.2)',
            transform: `translateY(${(1 - reveal) * 20}px)`,
          }}
        >
          <div style={{fontSize: 14, color: '#777887', letterSpacing: '0.08em'}}>UNQ SHOP</div>
          <div style={{marginTop: 10, fontSize: 17, fontWeight: 700}}>Notebook bestellt</div>
          <div style={{marginTop: 14, height: 7, borderRadius: 6, background: '#d9f4eb'}}>
            <div style={{width: '100%', height: '100%', borderRadius: 6, background: '#48b590'}} />
          </div>
          <div style={{marginTop: 9, color: '#25866a', fontSize: 13}}>Alles bereit für die Lieferung ✓</div>
        </div>
      ) : null}
    </IllustrationCanvas>
  );
}

function DeliveryIllustration({frame, duration}: {frame: number; duration: number}) {
  const travel = interpolate(frame, [0, duration * 0.72], [-330, 60], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <IllustrationCanvas background="#bfe0e5">
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 105, background: '#d7d0bc'}} />
      <div style={{position: 'absolute', right: 24, bottom: 104, width: 250, height: 315, borderRadius: '120px 120px 0 0', background: '#f2e7d4'}} />
      <div style={{position: 'absolute', right: 64, bottom: 104, width: 170, height: 182, borderRadius: '86px 86px 0 0', background: '#d4c3a9'}} />
      <div style={{position: 'absolute', right: 132, bottom: 104, width: 48, height: 102, borderRadius: '22px 22px 0 0', background: '#865f4a'}} />
      <div style={{position: 'absolute', right: 63, top: 79, width: 72, height: 73, border: '8px solid #fffaf0', background: '#92c5ce'}} />
      <PersonSvg
        style={{right: 49, bottom: 72, width: 142, height: 234}}
        shirt="#df2454"
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 94,
          width: 470,
          height: 177,
          transform: `translateX(${travel}px)`,
        }}
      >
        <div style={{position: 'absolute', left: 0, bottom: 28, width: 325, height: 127, borderRadius: '17px 10px 8px 8px', background: '#fff', boxShadow: '0 13px 22px rgba(40,54,59,0.16)'}}>
          <Img src={staticFile('brand/UNQ_Logo_Positive_Web.svg')} style={{position: 'absolute', left: 30, top: 34, width: 155, height: 'auto'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 9, background: colors.pink}} />
        </div>
        <div style={{position: 'absolute', left: 325, bottom: 28, width: 130, height: 105, borderRadius: '8px 24px 8px 8px', background: '#ececf0', clipPath: 'polygon(0 0, 70% 0,100% 32%,100% 100%,0 100%)'}} />
        {[68, 351].map((left) => (
          <div key={left} style={{position: 'absolute', left, bottom: 0, width: 62, height: 62, border: '10px solid #34354c', borderRadius: '50%', background: '#9ea1ae'}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 30, top: 28, padding: '9px 14px', color: '#25745f', borderRadius: 20, background: '#effbf5', fontSize: 13, fontWeight: 700}}>UNQ · DIREKT ZU DIR</div>
    </IllustrationCanvas>
  );
}

function UnboxingIllustration({frame}: {frame: number}) {
  const reveal = spring({frame: frame - 6, fps: 30, config: {damping: 16}});
  return (
    <IllustrationCanvas background="#eadfce">
      <div style={{position: 'absolute', left: 30, right: 30, top: 0, height: 300, background: '#d8e8e8'}} />
      <div style={{position: 'absolute', left: 70, top: 42, width: 190, height: 160, border: '10px solid #fff8eb', background: 'linear-gradient(#a6d0d5 60%,#a7c49c 60%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 160, background: '#c6a889'}} />
      <PersonSvg sitting style={{left: 65, bottom: 95, width: 180, height: 295, transform: `translateY(${(1 - reveal) * 10}px)`}} />
      <div style={{position: 'absolute', left: 252, bottom: 120, width: 390, height: 182, borderRadius: 12, background: 'linear-gradient(135deg,#d9aa76,#b97e4c)', boxShadow: '0 18px 28px rgba(67,49,35,0.18)'}}>
        <div style={{position: 'absolute', left: '48%', top: 0, bottom: 0, width: 32, background: 'rgba(255,235,194,0.35)'}} />
        <div style={{position: 'absolute', left: 20, top: -25, width: 190, height: 32, transform: `rotate(${(1 - reveal) * -18}deg)`, transformOrigin: 'right bottom', background: '#c9925e', clipPath: 'polygon(0 0,100% 0,100% 100%,15% 100%)'}} />
        <div style={{position: 'absolute', right: 20, top: -25, width: 190, height: 32, transform: `rotate(${(1 - reveal) * 18}deg)`, transformOrigin: 'left bottom', background: '#c9925e', clipPath: 'polygon(0 0,100% 0,85% 100%,0 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: 345, top: 93, width: 235, height: 150, padding: 8, borderRadius: 15, background: '#34364b', transform: `translateY(${(1 - reveal) * 65}px)`}}>
        <div style={{height: '100%', borderRadius: 8, background: 'linear-gradient(145deg,#505b87,#df2454)'}} />
      </div>
      <div style={{position: 'absolute', left: 319, top: 242, width: 286, height: 14, borderRadius: 10, background: '#babcc7'}} />
      <div style={{position: 'absolute', right: 38, top: 42, padding: '10px 14px', color: '#267e63', borderRadius: 20, background: '#effbf5', fontSize: 14, fontWeight: 700}}>READY TO GO ✓</div>
    </IllustrationCanvas>
  );
}

function AutopilotIllustration({frame, duration}: {frame: number; duration: number}) {
  const progress = interpolate(frame, [12, duration - 18], [4, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <IllustrationCanvas background="#dce8e7">
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 115, background: '#c5ad91'}} />
      <div style={{position: 'absolute', left: 65, bottom: 104, width: 525, height: 20, borderRadius: 10, background: '#875e48'}} />
      <div style={{position: 'absolute', left: 96, bottom: 0, width: 14, height: 105, background: '#75513f'}} />
      <div style={{position: 'absolute', right: 86, bottom: 0, width: 14, height: 105, background: '#75513f'}} />
      <PersonSvg sitting style={{left: 0, bottom: 72, width: 180, height: 295}} />
      <div style={{position: 'absolute', left: 248, bottom: 129, width: 267, height: 182, padding: 11, borderRadius: 17, background: '#303247'}}>
        <div style={{height: '100%', padding: 18, borderRadius: 9, background: '#f7f7fa', color: '#202138'}}>
          <div style={{fontSize: 13, color: '#555b81', fontWeight: 700}}>WINDOWS AUTOPILOT</div>
          <div style={{marginTop: 14, fontSize: 17, fontWeight: 700}}>Dein Gerät wird eingerichtet</div>
          <div style={{marginTop: 12, height: 8, borderRadius: 8, background: '#e1e2e8'}}>
            <div style={{width: `${progress}%`, height: '100%', borderRadius: 8, background: colors.pink}} />
          </div>
          <div style={{marginTop: 8, color: '#686b7a', fontSize: 12}}>{progress >= 98 ? 'Alles bereit ✓' : `Einrichtung ${Math.round(progress)}%`}</div>
        </div>
      </div>
      <div style={{position: 'absolute', right: 25, top: 30, width: 72, height: 72, display: 'grid', placeItems: 'center', color: '#fff', borderRadius: '50%', background: '#55b992', fontSize: 32}}>✓</div>
    </IllustrationCanvas>
  );
}

function SupportIllustration({frame}: {frame: number}) {
  const reveal = spring({frame: frame - 8, fps: 30, config: {damping: 17}});
  return (
    <IllustrationCanvas background="#e6e9e5">
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 115, background: '#c7ae93'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 108, height: 18, background: '#846047'}} />
      <PersonSvg headset style={{left: 62, bottom: 83, width: 182, height: 298, transform: `translateY(${(1 - reveal) * 12}px)`}} shirt="#7765a8" />
      <div style={{position: 'absolute', left: 292, bottom: 137, width: 278, height: 192, padding: 11, borderRadius: 16, background: '#38394e'}}>
        <div style={{height: '100%', padding: 17, borderRadius: 8, background: '#f8f8fa', color: '#24253b'}}>
          <div style={{fontSize: 14, color: '#767887'}}>UNQ SERVICE CENTER</div>
          <div style={{marginTop: 14, fontSize: 19, fontWeight: 700}}>Alles im grünen Bereich</div>
          {['Sicherheitsupdates', 'Geräteverwaltung', 'Persönlicher Support'].map((item, index) => (
            <div key={item} style={{display: 'flex', justifyContent: 'space-between', marginTop: 11, color: '#595b69', fontSize: 13}}>
              <span>{item}</span>
              <span style={{color: index === 2 ? colors.pink : '#29936e'}}>✓</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', right: 30, top: 30, width: 55, height: 55, display: 'grid', placeItems: 'center', color: '#fff', borderRadius: '50%', background: colors.pink, fontSize: 25, fontWeight: 700}}>?</div>
    </IllustrationCanvas>
  );
}

function WorkplaceIllustration({frame}: {frame: number}) {
  const reveal = spring({frame: frame - 8, fps: 30, config: {damping: 18}});
  const cards = [
    {label: 'ZU HAUSE', color: '#dcebed', shirt: '#df2454'},
    {label: 'IM BÜRO', color: '#e8e0d4', shirt: '#6876ad'},
  ];
  return (
    <IllustrationCanvas background="#f0eee9">
      {cards.map((card, index) => (
        <div
          key={card.label}
          style={{
            position: 'absolute',
            left: 28 + index * 400,
            top: 68,
            width: 365,
            height: 390,
            overflow: 'hidden',
            borderRadius: 22,
            background: card.color,
            boxShadow: '0 16px 30px rgba(32,38,51,0.16)',
            transform: `translateY(${(1 - reveal) * (index + 1) * 18}px)`,
          }}
        >
          <div style={{position: 'absolute', left: 20, top: 20, color: '#414355', fontSize: 13, letterSpacing: '0.12em', fontWeight: 700}}>{card.label}</div>
          <PersonSvg sitting style={{left: 28, top: 68, width: 165, height: 275}} shirt={card.shirt} />
          <div style={{position: 'absolute', right: 20, bottom: 100, width: 145, height: 92, padding: 7, borderRadius: 10, background: '#36384c'}}>
            <div style={{height: '100%', borderRadius: 5, background: 'linear-gradient(135deg,#596389,#df2454)'}} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 78, height: 13, background: '#85634d'}} />
          <div style={{position: 'absolute', right: 31, bottom: 0, width: 11, height: 80, background: '#71513f'}} />
        </div>
      ))}
    </IllustrationCanvas>
  );
}

function SceneFrame({
  logoFile,
  frame,
  duration,
  kicker,
  title,
  body,
  children,
}: {
  logoFile: string;
  frame: number;
  duration: number;
  kicker: string;
  title: string;
  body: string;
  children: ReactNode;
}) {
  const reveal = spring({frame: frame - 7, fps: 30, config: {damping: 20}});
  const lift = (1 - reveal) * 24;
  return (
    <>
      <BrandHeader logoFile={logoFile} />
      <div
        style={{
          position: 'absolute',
          left: 150,
          right: 150,
          top: 245,
          bottom: 155,
          display: 'flex',
          alignItems: 'center',
          gap: 60,
          transform: `translateY(${lift}px)`,
        }}
      >
        <div style={{width: 700, flexShrink: 0}}>
          <Eyebrow>{kicker}</Eyebrow>
          <h2 style={titleStyle}>{title}</h2>
          <p style={bodyStyle}>{body}</p>
        </div>
        <div style={{flex: 1, height: '100%', position: 'relative'}}>
          {children}
        </div>
      </div>
      <SceneFooter label="UNQ · Workplace as a Service" />
      <ProgressDots frame={frame} duration={duration} />
    </>
  );
}

function BrandHeader({logoFile}: {logoFile: string}) {
  return (
    <div style={{position: 'absolute', left: 150, top: 65}}>
      <Img src={staticFile(logoFile)} style={{width: 260, height: 'auto'}} />
    </div>
  );
}

function Eyebrow({children}: {children: ReactNode}) {
  return (
    <div
      style={{
        color: colors.pink,
        fontSize: 20,
        fontWeight: 700,
        letterSpacing: '0.16em',
      }}
    >
      {children}
    </div>
  );
}

function SceneFooter({label}: {label: string}) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 150,
        right: 150,
        bottom: 62,
        display: 'flex',
        justifyContent: 'space-between',
        color: '#9293a5',
        fontSize: 17,
        letterSpacing: '0.08em',
      }}
    >
      <span>{label}</span>
      <span>UNQ</span>
    </div>
  );
}

function ProgressDots({frame, duration}: {frame: number; duration: number}) {
  const progress = interpolate(frame, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 150,
        bottom: 104,
        width: 210,
        height: 3,
        backgroundColor: 'rgba(255,255,255,0.12)',
      }}
    >
      <div
        style={{
          width: `${progress * 100}%`,
          height: '100%',
          backgroundColor: colors.pink,
        }}
      />
    </div>
  );
}

function OpeningOrbit({reveal}: {reveal: number}) {
  return (
    <div
      style={{
        position: 'absolute',
        right: 210,
        top: 235,
        width: 560,
        height: 560,
        border: '1px solid rgba(255,255,255,0.18)',
        borderRadius: '50%',
        transform: `scale(${0.8 + reveal * 0.2}) rotate(${reveal * 14}deg)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 105,
          top: 105,
          width: 350,
          height: 350,
          border: `2px solid ${colors.pink}`,
          borderRadius: '50%',
          boxShadow: `0 0 80px rgba(223,36,84,${0.15 + reveal * 0.12})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 210,
          top: 210,
          width: 140,
          height: 140,
          borderRadius: 34,
          background: 'linear-gradient(145deg, #f8f6fa, #d6d3e2)',
          boxShadow: '0 35px 100px rgba(0,0,0,0.35)',
          transform: `rotate(-12deg) translateY(${(1 - reveal) * 28}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            top: 27,
            height: 5,
            borderRadius: 4,
            backgroundColor: colors.pink,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 24,
            top: 49,
            width: 50,
            height: 50,
            borderRadius: 14,
            backgroundColor: '#22243c',
          }}
        />
      </div>
    </div>
  );
}

function ShopVisual({frame}: {frame: number}) {
  const reveal = spring({frame: frame - 16, fps: 30, config: {damping: 18}});
  return (
    <div
      style={{
        position: 'absolute',
        inset: '30px 0 10px',
        padding: 32,
        color: colors.ink,
        borderRadius: 30,
        backgroundColor: '#f5f4f8',
        boxShadow: '0 30px 100px rgba(0,0,0,0.3)',
        transform: `translateY(${(1 - reveal) * 28}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 19,
          fontWeight: 700,
          letterSpacing: '0.05em',
        }}
      >
        <span>UNQ SHOP</span>
        <span style={{color: '#777887'}}>Arbeitsplatzgeräte</span>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 30,
          height: 290,
          marginTop: 22,
          padding: 25,
          borderRadius: 22,
          backgroundColor: '#e8e7ee',
        }}
      >
        <LaptopMini />
        <div>
          <div style={{fontSize: 28, fontWeight: 700}}>Business Notebook</div>
          <div style={{marginTop: 12, color: '#696a77', fontSize: 19}}>
            Bereit für den ersten Arbeitstag
          </div>
          <div style={{marginTop: 28, fontSize: 25, fontWeight: 700}}>
            Konfiguriert für dein Team
          </div>
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 25,
        }}
      >
        <span style={{fontSize: 19, color: '#626370'}}>
          Bestellung sicher abgeschlossen
        </span>
        <span
          style={{
            padding: '16px 27px',
            color: '#fff',
            borderRadius: 12,
            backgroundColor: colors.pink,
            fontSize: 19,
            fontWeight: 700,
          }}
        >
          Bestellt ✓
        </span>
      </div>
    </div>
  );
}

function LaptopMini() {
  return (
    <div style={{width: 215, flexShrink: 0}}>
      <div
        style={{
          height: 135,
          padding: 8,
          borderRadius: '12px 12px 5px 5px',
          backgroundColor: '#292b3e',
        }}
      >
        <div
          style={{
            height: '100%',
            borderRadius: 5,
            background:
              'linear-gradient(135deg, #343a68 0%, #555b95 52%, #df2454 100%)',
          }}
        />
      </div>
      <div
        style={{
          height: 12,
          margin: '0 -10px',
          borderRadius: '2px 2px 12px 12px',
          backgroundColor: '#b9bbc8',
        }}
      />
    </div>
  );
}

function TruckVisual({frame, duration}: {frame: number; duration: number}) {
  const travel = interpolate(frame, [0, duration * 0.75], [-520, 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div style={{position: 'absolute', inset: '30px 0 0', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          right: 18,
          bottom: 144,
          width: 160,
          height: 230,
          borderRadius: '80px 80px 0 0',
          backgroundColor: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 30,
            top: 70,
            width: 100,
            height: 110,
            borderRadius: 12,
            backgroundColor: '#242740',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 100,
          height: 2,
          backgroundColor: 'rgba(255,255,255,0.2)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 25,
          bottom: 112,
          width: 570,
          height: 205,
          transform: `translateX(${travel}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            bottom: 30,
            width: 395,
            height: 150,
            borderRadius: '18px 12px 8px 8px',
            background: 'linear-gradient(160deg, #fff, #e8e7ee)',
            boxShadow: '0 30px 60px rgba(0,0,0,0.35)',
          }}
        >
          <Img
            src={staticFile('brand/UNQ_Logo_Positive_Web.svg')}
            style={{
              position: 'absolute',
              left: 38,
              top: 43,
              width: 185,
              height: 'auto',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 10,
              borderRadius: '0 0 8px 8px',
              backgroundColor: colors.pink,
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 395,
            bottom: 30,
            width: 160,
            height: 118,
            borderRadius: '8px 26px 8px 8px',
            background: 'linear-gradient(150deg, #fff, #d7d8e2)',
            clipPath: 'polygon(0 0, 72% 0, 100% 34%, 100% 100%, 0 100%)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: 12,
              top: 16,
              width: 88,
              height: 68,
              borderRadius: '4px 18px 0 0',
              backgroundColor: '#aeb2c4',
            }}
          />
        </div>
        {[95, 420].map((left) => (
          <div
            key={left}
            style={{
              position: 'absolute',
              left,
              bottom: 0,
              width: 78,
              height: 78,
              border: '12px solid #25273a',
              borderRadius: '50%',
              backgroundColor: '#9da0ae',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 14,
                borderRadius: '50%',
                backgroundColor: '#37394d',
              }}
            />
          </div>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 30,
          top: 60,
          padding: '12px 19px',
          color: colors.green,
          border: '1px solid rgba(104,215,177,0.35)',
          borderRadius: 30,
          backgroundColor: 'rgba(104,215,177,0.08)',
          fontSize: 18,
          letterSpacing: '0.04em',
        }}
      >
        LIEFERUNG IN VORBEREITUNG
      </div>
    </div>
  );
}

function UnboxingVisual({frame}: {frame: number}) {
  const reveal = spring({frame: frame - 7, fps: 30, config: {damping: 16}});
  const laptopY = interpolate(reveal, [0, 1], [70, -35]);
  return (
    <div style={{position: 'absolute', inset: '40px 0 0'}}>
      <div
        style={{
          position: 'absolute',
          left: 115,
          top: 75,
          width: 465,
          height: 280,
          transform: `translateY(${laptopY}px)`,
          opacity: reveal,
        }}
      >
        <LaptopMini />
        <div
          style={{
            position: 'absolute',
            top: -25,
            right: 20,
            width: 72,
            height: 72,
            display: 'grid',
            placeItems: 'center',
            color: colors.ink,
            borderRadius: '50%',
            backgroundColor: colors.green,
            fontSize: 35,
            fontWeight: 700,
          }}
        >
          ✓
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 90,
          bottom: 80,
          width: 500,
          height: 200,
          borderRadius: 12,
          background: 'linear-gradient(135deg, #d3a271, #a87045)',
          boxShadow: '0 35px 90px rgba(0,0,0,0.35)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            bottom: 0,
            width: 45,
            backgroundColor: 'rgba(255,235,194,0.28)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 38,
            top: 35,
            width: 120,
            height: 72,
            border: '2px solid rgba(255,240,210,0.5)',
            borderRadius: 6,
          }}
        >
          <div style={{margin: 12, color: '#fff1db', fontSize: 15}}>
            UNQ<br />READY
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: -25,
            width: 250,
            height: 35,
            transform: `rotate(${-5 + reveal * 5}deg)`,
            transformOrigin: 'right bottom',
            backgroundColor: '#c18d5c',
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 20% 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: -25,
            width: 250,
            height: 35,
            transform: `rotate(${5 - reveal * 5}deg)`,
            transformOrigin: 'left bottom',
            backgroundColor: '#bd8757',
            clipPath: 'polygon(0 0, 100% 0, 80% 100%, 0 100%)',
          }}
        />
      </div>
    </div>
  );
}

function AutopilotVisual({frame, duration}: {frame: number; duration: number}) {
  const progress = interpolate(frame, [12, duration - 18], [4, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 38,
        top: 70,
        width: 670,
        height: 425,
        padding: 18,
        borderRadius: 25,
        backgroundColor: '#d8d9e3',
        boxShadow: '0 35px 100px rgba(0,0,0,0.35)',
      }}
    >
      <div
        style={{
          height: '100%',
          padding: '46px 42px',
          borderRadius: 12,
          background:
            'radial-gradient(ellipse at 100% 0%, rgba(223,36,84,0.4), transparent 50%), #171a2c',
        }}
      >
        <div style={{color: '#9296b5', fontSize: 18, letterSpacing: '0.08em'}}>
          WINDOWS AUTOPILOT
        </div>
        <div style={{marginTop: 24, fontSize: 30, fontWeight: 700}}>
          Dein Gerät wird eingerichtet
        </div>
        <div style={{marginTop: 15, color: colors.muted, fontSize: 19}}>
          Apps und Einstellungen werden bereitgestellt.
        </div>
        <div
          style={{
            height: 9,
            marginTop: 38,
            overflow: 'hidden',
            borderRadius: 9,
            backgroundColor: 'rgba(255,255,255,0.13)',
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              borderRadius: 9,
              background: `linear-gradient(90deg, ${colors.pink}, #ff7b99)`,
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 14,
            color: '#c4c5d2',
            fontSize: 17,
          }}
        >
          <span>{progress >= 98 ? 'Alles bereit' : 'Arbeitsplatz wird vorbereitet'}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>
    </div>
  );
}

function OperationsVisual({frame}: {frame: number}) {
  const reveal = spring({frame: frame - 12, fps: 30, config: {damping: 20}});
  const cards = [
    {title: 'Geräteverwaltung', detail: 'Alle Geräte im Blick', icon: '▦'},
    {title: 'Sicherheitsupdates', detail: 'Aktuell und geschützt', icon: '✓'},
    {title: 'Support', detail: 'Wir sind für dich da', icon: '?'},
  ];
  return (
    <div
      style={{
        position: 'absolute',
        left: 15,
        right: 0,
        top: 48,
        padding: 30,
        color: colors.ink,
        borderRadius: 26,
        backgroundColor: '#f5f4f8',
        boxShadow: '0 35px 90px rgba(0,0,0,0.3)',
        transform: `translateY(${(1 - reveal) * 24}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{fontSize: 17, color: '#767887'}}>UNQ SERVICE CENTER</div>
          <div style={{marginTop: 8, fontSize: 30, fontWeight: 700}}>
            Dein Arbeitsplatz. Betreut.
          </div>
        </div>
        <div
          style={{
            padding: '10px 15px',
            color: '#147b61',
            borderRadius: 22,
            backgroundColor: '#d9f4eb',
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          ● ALLES AKTUELL
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 14,
          marginTop: 24,
        }}
      >
        {cards.map((card, index) => (
          <div
            key={card.title}
            style={{
              flex: 1,
              minHeight: 170,
              padding: 18,
              border: '1px solid #e1e1e8',
              borderRadius: 17,
              backgroundColor: '#fff',
              transform: `translateY(${(1 - reveal) * (index + 1) * 12}px)`,
            }}
          >
            <div
              style={{
                width: 43,
                height: 43,
                display: 'grid',
                placeItems: 'center',
                color: colors.pink,
                borderRadius: 13,
                backgroundColor: '#fce8ed',
                fontSize: 23,
                fontWeight: 700,
              }}
            >
              {card.icon}
            </div>
            <div style={{marginTop: 17, fontSize: 18, fontWeight: 700}}>
              {card.title}
            </div>
            <div style={{marginTop: 7, color: '#777887', fontSize: 15}}>
              {card.detail}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ClosingVisual({frame}: {frame: number}) {
  const reveal = spring({frame: frame - 7, fps: 30, config: {damping: 20}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 75,
        top: 120,
        width: 560,
        height: 330,
        display: 'grid',
        placeItems: 'center',
        border: `1px solid rgba(223,36,84,${0.2 + reveal * 0.4})`,
        borderRadius: 34,
        background:
          'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))',
        boxShadow: `0 0 80px rgba(223,36,84,${reveal * 0.12})`,
        transform: `scale(${0.93 + reveal * 0.07})`,
      }}
    >
      <div
        style={{
          width: 320,
          height: 205,
          padding: 12,
          borderRadius: 20,
          background: 'linear-gradient(135deg, #f6f5f9, #c8c9d5)',
        }}
      >
        <div
          style={{
            height: '100%',
            display: 'grid',
            placeItems: 'center',
            borderRadius: 11,
            background:
              'radial-gradient(ellipse at 100% 0%, rgba(223,36,84,0.65), transparent 55%), #20233a',
          }}
        >
          <div
            style={{
              width: 90,
              height: 90,
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              borderRadius: 25,
              backgroundColor: colors.pink,
              fontSize: 38,
              fontWeight: 700,
              transform: `rotate(${(1 - reveal) * -12}deg)`,
            }}
          >
            U
          </div>
        </div>
      </div>
    </div>
  );
}

function EndCard({frame}: {frame: number}) {
  const reveal = spring({frame: frame - 10, fps: 30, config: {damping: 18}});
  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        transform: `translateY(${(1 - reveal) * 20}px)`,
      }}
    >
      <Img
        src={staticFile('brand/UNQ_Logo-Claim_Negative_Web.svg')}
        style={{width: 440, height: 'auto'}}
      />
      <div
        style={{
          width: 78,
          height: 5,
          marginTop: 42,
          backgroundColor: colors.pink,
        }}
      />
      <div
        style={{
          marginTop: 30,
          fontSize: 34,
          fontWeight: 700,
          letterSpacing: '-0.02em',
        }}
      >
        Workplace as a Service
      </div>
      <div style={{marginTop: 14, color: colors.muted, fontSize: 22}}>
        Einfach bestellt. Schnell einsatzbereit. Zuverlässig betreut.
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 72,
          color: '#9293a5',
          fontSize: 16,
          letterSpacing: '0.12em',
        }}
      >
        UNQ · DER ARBEITSPLATZ, DER EINFACH LÄUFT
      </div>
    </AbsoluteFill>
  );
}

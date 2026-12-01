import type {FC, ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {sceneOf, shopBeats} from '../beats';
import {Icon} from '../parts/Icon';
import {Laptop} from '../parts/Laptop';
import {UniqLogo} from '../parts/Logo';
import {
  BrandBar,
  Burst,
  Camera,
  CheckBadge,
  Cursor,
  Ripple,
  StepTitle,
} from '../parts/Stage';
import {C, FONT, easeInOut, glide, pop, tween} from '../theme';

const BROWSER = {left: 330, top: 76, width: 1260, height: 790};
const CARD = {top: 286, width: 364, height: 372, gap: 40, left: 44};
const BUTTON = {left: 916, top: 684, width: 300, height: 70};

const screenFill = (from: string, to: string) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `linear-gradient(135deg, ${from}, ${to})`,
    }}
  />
);

const PRODUCTS: Array<{
  name: string;
  detail: string;
  tint: string;
  device: ReactNode;
}> = [
  {
    name: 'Notebook Light',
    detail: 'Leicht und mobil',
    tint: C.sky,
    device: (
      <Laptop width={170} style={{left: '50%', top: 150}}>
        {screenFill('#4b5aa8', '#8fb6e6')}
      </Laptop>
    ),
  },
  {
    name: 'Notebook Pro',
    detail: 'Mehr Leistung für jeden Tag',
    tint: C.pinkSoft,
    device: (
      <Laptop width={200} style={{left: '50%', top: 156}}>
        {screenFill(C.pinkDark, C.pink)}
      </Laptop>
    ),
  },
  {
    name: 'Desktop Set',
    detail: 'Für den festen Arbeitsplatz',
    tint: C.mintSoft,
    device: (
      <svg
        viewBox="0 0 240 150"
        width={240}
        height={150}
        style={{position: 'absolute', left: 62, top: 14}}
      >
        <rect x={40} y={6} width={160} height={100} rx={10} fill="#1b1d33" />
        <rect x={48} y={14} width={144} height={84} rx={5} fill="#3aa98a" />
        <rect x={110} y={106} width={20} height={22} fill="#b9bccb" />
        <rect x={84} y={126} width={72} height={8} rx={4} fill="#b9bccb" />
        <rect x={56} y={140} width={128} height={9} rx={4.5} fill="#d5d7e3" />
      </svg>
    ),
  },
];

export const ShopScene: FC = () => {
  const frame = useCurrentFrame();
  const {duration} = sceneOf('shop');
  const beats = shopBeats;

  const enter = glide(frame, 2, 30);
  const selected = glide(frame, beats.select, 12);
  const ordered = frame >= beats.click;
  const orderedPop = pop(frame, beats.click);

  const cardCenter = {
    x: BROWSER.left + CARD.left + (CARD.width + CARD.gap) + CARD.width / 2 + 24,
    y: BROWSER.top + CARD.top + CARD.height / 2 + 40,
  };
  const buttonCenter = {
    x: BROWSER.left + BUTTON.left + BUTTON.width / 2 + 16,
    y: BROWSER.top + BUTTON.top + BUTTON.height / 2 + 10,
  };
  const toCard = tween(frame, 24, beats.select - 3, 0, 1, easeInOut);
  const toButton = tween(frame, beats.select + 8, beats.click - 5, 0, 1, easeInOut);
  const leave = tween(frame, beats.click + 12, beats.click + 34, 0, 1, easeInOut);
  const cursorX =
    1560 +
    (cardCenter.x - 1560) * toCard +
    (buttonCenter.x - cardCenter.x) * toButton +
    150 * leave;
  const cursorY =
    1040 +
    (cardCenter.y - 1040) * toCard +
    (buttonCenter.y - cardCenter.y) * toButton +
    120 * leave -
    Math.sin(toCard * Math.PI) * 60;
  const press = (at: number) =>
    tween(frame, at - 2, at + 1, 0, 1) - tween(frame, at + 2, at + 6, 0, 1);

  const toast = pop(frame, beats.shipped);
  const track = tween(frame, beats.shipped + 6, duration - 10, 0, 1, easeInOut);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(140deg, ${C.lilac}, ${C.paper} 70%)`,
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -180 + Math.sin(frame / 50) * 20,
          top: 520,
          width: 620,
          height: 620,
          borderRadius: '50%',
          backgroundColor: 'rgba(223,36,84,0.07)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 1500 + Math.cos(frame / 44) * 18,
          top: -160,
          width: 520,
          height: 520,
          borderRadius: '50%',
          backgroundColor: 'rgba(255,255,255,0.7)',
        }}
      />

      <Camera frame={frame} duration={duration} to={{scale: 1.06, y: -8}}>
        <div style={{position: 'absolute', inset: 0, perspective: 2200}}>
          <div
            style={{
              position: 'absolute',
              ...BROWSER,
              overflow: 'hidden',
              borderRadius: 26,
              backgroundColor: C.white,
              boxShadow: '0 50px 120px rgba(14,16,33,0.22)',
              opacity: Math.min(1, enter * 1.6),
              transform: `translateY(${(1 - enter) * 160}px) rotateX(${(1 - enter) * 16}deg)`,
              transformOrigin: '50% 100%',
            }}
          >
            <div
              style={{
                height: 58,
                display: 'flex',
                alignItems: 'center',
                padding: '0 22px',
                backgroundColor: '#f1eff6',
              }}
            >
              {['#ef6a6a', '#f5c04e', '#59c98f'].map((color) => (
                <div
                  key={color}
                  style={{
                    width: 14,
                    height: 14,
                    marginRight: 9,
                    borderRadius: '50%',
                    backgroundColor: color,
                  }}
                />
              ))}
              <div
                style={{
                  width: 440,
                  height: 34,
                  margin: '0 auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  borderRadius: 17,
                  backgroundColor: C.white,
                  color: C.inkMuted,
                  fontSize: 17,
                  fontWeight: 600,
                  transform: 'translateX(-28px)',
                }}
              >
                <Icon name="lock" size={17} color={C.inkMuted} strokeWidth={2.2} />
                UNIQ Shop
              </div>
            </div>

            <div
              style={{
                height: 84,
                display: 'flex',
                alignItems: 'center',
                padding: '0 44px',
                borderBottom: `1px solid ${C.line}`,
              }}
            >
              <UniqLogo width={124} />
              <div
                style={{
                  display: 'flex',
                  gap: 38,
                  marginLeft: 64,
                  color: C.inkMuted,
                  fontSize: 20,
                  fontWeight: 600,
                }}
              >
                <span style={{color: C.ink, fontWeight: 800}}>Arbeitsplatz</span>
                <span>Zubehör</span>
                <span>Service</span>
              </div>
              <div
                style={{
                  position: 'relative',
                  width: 54,
                  height: 54,
                  marginLeft: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  backgroundColor: C.paper,
                  transform: `scale(${1 + 0.18 * Math.sin(Math.PI * tween(frame, beats.click, beats.click + 12, 0, 1))})`,
                }}
              >
                <Icon name="cart" size={28} strokeWidth={2} />
                {ordered ? (
                  <div
                    style={{
                      position: 'absolute',
                      right: -4,
                      top: -4,
                      width: 24,
                      height: 24,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      backgroundColor: C.pink,
                      color: C.white,
                      fontSize: 14,
                      fontWeight: 800,
                      transform: `scale(${orderedPop})`,
                    }}
                  >
                    1
                  </div>
                ) : null}
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                left: 44,
                top: 168,
                color: C.ink,
                fontSize: 40,
                fontWeight: 800,
                letterSpacing: '-0.025em',
              }}
            >
              Arbeitsplatz auswählen
            </div>
            <div
              style={{
                position: 'absolute',
                left: 44,
                top: 226,
                color: C.inkMuted,
                fontSize: 21,
                fontWeight: 500,
              }}
            >
              Gerät, Einrichtung und Betrieb inklusive.
            </div>

            {PRODUCTS.map((product, index) => {
              const appear = pop(frame, beats.cards + index * 6);
              const active = index === 1 ? selected : 0;
              return (
                <div
                  key={product.name}
                  style={{
                    position: 'absolute',
                    left: CARD.left + index * (CARD.width + CARD.gap),
                    top: CARD.top - active * 12,
                    width: CARD.width,
                    height: CARD.height,
                    padding: 18,
                    boxSizing: 'border-box',
                    borderRadius: 24,
                    backgroundColor: C.white,
                    border: `3px solid ${active > 0.5 ? C.pink : C.line}`,
                    boxShadow: `0 ${10 + active * 20}px ${24 + active * 30}px rgba(14,16,33,${0.06 + active * 0.1})`,
                    opacity: Math.min(1, appear * 1.5),
                    transform: `translateY(${(1 - appear) * 50}px) scale(${0.92 + appear * 0.08})`,
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                      height: 178,
                      overflow: 'hidden',
                      borderRadius: 16,
                      backgroundColor: product.tint,
                    }}
                  >
                    {product.device}
                  </div>
                  <div
                    style={{
                      marginTop: 20,
                      color: C.ink,
                      fontSize: 27,
                      fontWeight: 800,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {product.name}
                  </div>
                  <div
                    style={{marginTop: 6, color: C.inkMuted, fontSize: 19, fontWeight: 500}}
                  >
                    {product.detail}
                  </div>
                  <div style={{display: 'flex', gap: 10, marginTop: 20}}>
                    {['inkl. Service', 'Autopilot'].map((chip, chipIndex) => (
                      <span
                        key={chip}
                        style={{
                          padding: '7px 14px',
                          borderRadius: 20,
                          backgroundColor: chipIndex === 0 ? C.pinkSoft : C.lilac,
                          color: chipIndex === 0 ? C.pink : C.inkSoft,
                          fontSize: 16,
                          fontWeight: 700,
                        }}
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                  {index === 1 ? (
                    <CheckBadge
                      frame={frame}
                      start={beats.select + 2}
                      size={52}
                      color={C.pink}
                      style={{position: 'absolute', right: -16, top: -16}}
                    />
                  ) : null}
                </div>
              );
            })}

            <div
              style={{
                position: 'absolute',
                left: 44,
                top: BUTTON.top + 20,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                color: C.inkMuted,
                fontSize: 20,
                fontWeight: 600,
                opacity: tween(frame, beats.cards + 20, beats.cards + 34, 0, 1),
              }}
            >
              <Icon name="truck" size={28} color={C.inkMuted} strokeWidth={2} />
              Lieferung direkt ins Büro oder nach Hause
            </div>
            <div
              style={{
                position: 'absolute',
                ...BUTTON,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                borderRadius: 18,
                backgroundColor: ordered
                  ? C.mint
                  : selected > 0.5
                    ? C.pink
                    : '#e9e6f0',
                color: ordered || selected > 0.5 ? C.white : C.inkMuted,
                fontSize: 24,
                fontWeight: 800,
                boxShadow:
                  selected > 0.5 ? '0 14px 30px rgba(223,36,84,0.28)' : 'none',
                opacity: tween(frame, beats.cards + 20, beats.cards + 34, 0, 1),
                transform: `scale(${1 - press(beats.click) * 0.06 + (ordered ? (orderedPop - 1) * 0.12 : 0)})`,
              }}
            >
              {ordered ? (
                <>
                  <Icon name="check" size={30} color={C.white} strokeWidth={3} />
                  Bestellt
                </>
              ) : (
                'Jetzt bestellen'
              )}
            </div>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 1250,
            top: 196,
            width: 400,
            padding: 22,
            boxSizing: 'border-box',
            borderRadius: 26,
            backgroundColor: C.ink,
            boxShadow: '0 30px 70px rgba(14,16,33,0.35)',
            opacity: Math.min(1, toast * 2),
            transform: `translateX(${(1 - toast) * 120}px) scale(${0.8 + toast * 0.2})`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div
              style={{
                width: 58,
                height: 58,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 18,
                backgroundColor: C.pink,
              }}
            >
              <Icon name="box" size={32} color={C.white} strokeWidth={2} />
            </div>
            <div>
              <div style={{color: C.white, fontSize: 25, fontWeight: 800}}>
                Bestellung unterwegs
              </div>
              <div style={{marginTop: 2, color: '#a9acc4', fontSize: 18, fontWeight: 500}}>
                Vorkonfiguriert von UNIQ
              </div>
            </div>
          </div>
          <div
            style={{
              position: 'relative',
              height: 8,
              marginTop: 26,
              borderRadius: 4,
              backgroundColor: 'rgba(255,255,255,0.16)',
            }}
          >
            <div
              style={{
                width: `${8 + track * 80}%`,
                height: '100%',
                borderRadius: 4,
                backgroundColor: C.pink,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: `${8 + track * 80}%`,
                top: -17,
                marginLeft: -19,
                width: 38,
                height: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                backgroundColor: C.white,
              }}
            >
              <Icon name="truck" size={22} color={C.pink} strokeWidth={2.2} />
            </div>
          </div>
        </div>

        <Ripple frame={frame} start={beats.select} x={cardCenter.x} y={cardCenter.y} size={150} />
        <Ripple frame={frame} start={beats.click} x={buttonCenter.x} y={buttonCenter.y} size={230} />
        <Burst frame={frame} start={beats.click + 1} x={buttonCenter.x - 16} y={buttonCenter.y - 10} distance={210} count={18} />
        {frame >= 20 ? (
          <Cursor
            x={cursorX}
            y={cursorY}
            pressed={press(beats.select) + press(beats.click)}
          />
        ) : null}
      </Camera>

      <BrandBar frame={frame} />
      <StepTitle frame={frame} step="1" title="Im Shop bestellen" />
    </AbsoluteFill>
  );
};

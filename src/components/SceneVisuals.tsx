import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneData } from '../types';
import { DynamicIcon } from './DynamicIcon';

interface SceneVisualsProps {
  scene: SceneData;
  nama_kampus: string;
  kota: string;
  wa_pmb: string;
  link_pmb: string;
  ig_handle: string;
}

const CARD_SURFACE: React.CSSProperties = {
  width: '100%',
  height: '100%',
  backgroundColor: '#121822',
  border: '1.5px solid rgba(255, 255, 255, 0.09)',
  borderRadius: 28,
  padding: '34px 32px',
  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.48)',
  position: 'relative',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};

const GearIcon: React.FC<{ size: number; color: string; rotation: number }> = ({
  size,
  color,
  rotation,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ transform: `rotate(${rotation}deg)` }}
  >
    <path
      d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7Z"
      stroke={color}
      strokeWidth="2.2"
    />
    <path
      d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      stroke={color}
      strokeWidth="2"
    />
  </svg>
);

const MouseCursor: React.FC<{ x: number; y: number; clicking: boolean }> = ({
  x,
  y,
  clicking,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `scale(${clicking ? 0.85 : 1})`,
      zIndex: 30,
      pointerEvents: 'none',
      filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.6))',
    }}
  >
    <svg width="42" height="42" viewBox="0 0 24 24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6">
      <path d="M5 3l14 9-6.5 1.5L10 20 5 3z" />
    </svg>
  </div>
);

export const SceneVisuals: React.FC<SceneVisualsProps> = ({
  scene,
  nama_kampus,
  kota,
  wa_pmb,
  link_pmb,
  ig_handle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, scene.durationFrames);
  const items = scene.items && scene.items.length > 0 ? scene.items : [scene.headline_accent];
  const itemIcons = Array.isArray(scene.item_icons) ? scene.item_icons : [];

  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.7 },
  });

  // 1. HOOK ARCHETYPE
  if (scene.archetype === 'hook') {
    const tapeProgress = spring({
      frame: Math.max(0, frame - Math.floor(dur * 0.45)),
      fps,
      config: { damping: 16, stiffness: 160 },
    });
    const showTape = Boolean(scene.badge_text);
    const gearRot = frame * 1.4;

    return (
      <div
        style={{
          ...CARD_SURFACE,
          alignItems: 'center',
          background: 'radial-gradient(circle at 50% 45%, #162235 0%, #0E131D 100%)',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 560,
            height: 440,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
          }}
        >
          {/* Floating Gears */}
          <div style={{ position: 'absolute', left: 32, top: 88, opacity: 0.8 }}>
            <GearIcon size={92} color="#475569" rotation={gearRot} />
          </div>
          <div style={{ position: 'absolute', right: 34, bottom: 78, opacity: 0.8 }}>
            <GearIcon size={82} color="#38BDF8" rotation={-gearRot * 1.2} />
          </div>

          {/* Center Blueprint Monitor with Dynamic Icon */}
          <div
            style={{
              width: 400,
              height: 280,
              borderRadius: 28,
              border: '3px solid #22D3EE',
              backgroundColor: 'rgba(15, 23, 42, 0.88)',
              boxShadow: '0 0 50px rgba(34, 211, 238, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              gap: 18,
            }}
          >
            <div
              style={{
                width: 108,
                height: 108,
                borderRadius: 24,
                backgroundColor: 'rgba(34, 211, 238, 0.14)',
                border: '2px solid rgba(34, 211, 238, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 26px rgba(34, 211, 238, 0.22)',
              }}
            >
              <DynamicIcon iconPath={scene.icon} size={64} color="#22D3EE" />
            </div>
            <div
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: '#E2E8F0',
                textAlign: 'center',
                lineHeight: 1.25,
              }}
            >
              {items[0]}
            </div>
          </div>

          {/* Floating Gold Badges */}
          <div
            style={{
              position: 'absolute',
              top: 26,
              right: 84,
              fontSize: 44,
              fontWeight: 900,
              color: '#FACC15',
              transform: `translateY(${Math.sin(frame * 0.12) * 8}px)`,
            }}
          >
            ✦
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: 34,
              left: 84,
              fontSize: 38,
              fontWeight: 900,
              color: '#FACC15',
              transform: `translateY(${Math.cos(frame * 0.12) * 8}px)`,
            }}
          >
            ★
          </div>
        </div>

        {/* Bottom Summary Pills with Dynamic Icons */}
        {items.length > 1 ? (
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 10 }}>
            {items.slice(1, 4).map((it, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: 'rgba(34, 211, 238, 0.12)',
                  border: '1px solid rgba(34, 211, 238, 0.35)',
                  borderRadius: 999,
                  padding: '10px 20px',
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#67E8F9',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <DynamicIcon iconPath={itemIcons[idx + 1]} size={24} color="#67E8F9" />
                <span>{it}</span>
              </div>
            ))}
          </div>
        ) : null}

        {/* Optional Diagonal Hazard Tape */}
        {showTape ? (
          <div
            style={{
              position: 'absolute',
              left: -60,
              right: -60,
              top: '44%',
              backgroundColor: '#FACC15',
              color: '#0B0F17',
              padding: '18px 24px',
              textAlign: 'center',
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              borderTop: '5px solid #0B0F17',
              borderBottom: '5px solid #0B0F17',
              boxShadow: '0 16px 36px rgba(0, 0, 0, 0.65)',
              transform: `rotate(-8deg) scaleX(${tapeProgress})`,
              opacity: frame >= Math.floor(dur * 0.45) ? 1 : 0,
            }}
          >
            ⚠ {scene.badge_text} ⚠
          </div>
        ) : null}
      </div>
    );
  }

  // 2. PIPELINE ARCHETYPE
  if (scene.archetype === 'pipeline') {
    const visibleList = items.slice(0, 5);
    const activeIndex = Math.min(
      visibleList.length - 1,
      Math.floor((frame / dur) * visibleList.length)
    );

    return (
      <div style={{ ...CARD_SURFACE, justifyContent: 'center', gap: 20 }}>
        {visibleList.map((text, idx) => {
          const itemEnter = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 16, stiffness: 160 },
          });
          const isLit = idx <= activeIndex;
          const barWidth = isLit
            ? idx < activeIndex
              ? 100
              : interpolate(
                  frame,
                  [(idx / visibleList.length) * dur, ((idx + 1) / visibleList.length) * dur],
                  [15, 100],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                )
            : 0;

          return (
            <div
              key={idx}
              style={{
                transform: `translateY(${interpolate(itemEnter, [0, 1], [24, 0])}px)`,
                opacity: itemEnter,
                backgroundColor: isLit ? 'rgba(34, 211, 238, 0.08)' : '#171E2C',
                border: isLit
                  ? '2px solid #22D3EE'
                  : '1.5px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 20,
                padding: '22px 26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
                boxShadow: isLit ? '0 0 24px rgba(34, 211, 238, 0.16)' : 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, flex: 1 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: isLit ? 'rgba(34, 211, 238, 0.16)' : '#263042',
                    border: isLit ? '1.5px solid #22D3EE' : '1.5px solid transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {itemIcons[idx] ? (
                    <DynamicIcon
                      iconPath={itemIcons[idx]}
                      size={28}
                      color={isLit ? '#06121E' : '#94A3B8'}
                      fallbackLabel={String(idx + 1)}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: isLit ? '#06121E' : '#94A3B8',
                      }}
                    >
                      {idx + 1}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 800,
                    color: isLit ? '#FFFFFF' : '#94A3B8',
                    lineHeight: 1.25,
                  }}
                >
                  {text}
                </div>
              </div>

              <div
                style={{
                  width: 110,
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 255, 255, 0.09)',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: `${barWidth}%`,
                    height: '100%',
                    backgroundColor: '#22D3EE',
                    borderRadius: 999,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // 3. STEP FLOW ARCHETYPE
  if (scene.archetype === 'step_flow') {
    const sourceA = items[0] || nama_kampus;
    const sourceB = items[1] || kota || 'Info Resmi';
    const centerTitle = scene.badge_text || 'PROSES UTAMA';
    const bottomNodes = items.slice(2, 5);
    const displayNodes =
      bottomNodes.length > 0 ? bottomNodes : ['Cepat', 'Terstruktur', 'Resmi'];

    return (
      <div style={{ ...CARD_SURFACE, justifyContent: 'space-between', padding: '38px 30px' }}>
        {/* Top Two Source Pills */}
        <div style={{ display: 'flex', justifyContent: 'space-around', gap: 18 }}>
          {[sourceA, sourceB].map((label, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                backgroundColor: '#192232',
                border: `2px solid ${idx === 0 ? '#EC4899' : '#6366F1'}`,
                borderRadius: 18,
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                fontSize: 24,
                fontWeight: 800,
                color: '#FFFFFF',
                textAlign: 'center',
                transform: `scale(${pop})`,
              }}
            >
              {itemIcons[idx] ? (
                <DynamicIcon
                  iconPath={itemIcons[idx]}
                  size={28}
                  color={idx === 0 ? '#EC4899' : '#818CF8'}
                />
              ) : (
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    backgroundColor: idx === 0 ? '#EC4899' : '#818CF8',
                    flexShrink: 0,
                  }}
                />
              )}
              <span>{label}</span>
            </div>
          ))}
        </div>

        {/* Dashed SVG Connectors */}
        <svg width="100%" height="84" viewBox="0 0 600 84">
          <path
            d="M 150 4 L 300 78 M 450 4 L 300 78"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="3.5"
            strokeDasharray="10 10"
            strokeDashoffset={-(frame * 1.8)}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Dashed Box */}
        <div
          style={{
            alignSelf: 'center',
            width: '78%',
            backgroundColor: 'rgba(34, 211, 238, 0.08)',
            border: '2.5px dashed #22D3EE',
            borderRadius: 22,
            padding: '24px 24px',
            textAlign: 'center',
            boxShadow: '0 0 32px rgba(34, 211, 238, 0.14)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <DynamicIcon iconPath={scene.icon} size={40} color="#22D3EE" />
          <div style={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF', textTransform: 'uppercase' }}>
            {centerTitle}
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: '#94A3B8' }}>
            {nama_kampus}
          </div>
        </div>

        {/* Bottom 3 Nodes */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, marginTop: 18 }}>
          {displayNodes.map((nodeText, idx) => {
            const colors = ['#FACC15', '#38BDF8', '#22C55E'];
            const c = colors[idx % colors.length];
            const nodePop = spring({
              frame: Math.max(0, frame - (16 + idx * 8)),
              fps,
              config: { damping: 14, stiffness: 170 },
            });
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  transform: `scale(${nodePop})`,
                  backgroundColor: '#18202F',
                  border: `1.5px solid ${c}`,
                  borderRadius: 18,
                  padding: '20px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    backgroundColor: `${c}22`,
                    color: c,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <DynamicIcon
                    iconPath={itemIcons[idx + 2]}
                    size={28}
                    color={c}
                    fallbackLabel={String(idx + 1)}
                  />
                </div>
                <div style={{ fontSize: 21, fontWeight: 700, color: '#F1F5F9', lineHeight: 1.25 }}>
                  {nodeText}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. CODE / TERMINAL ARCHETYPE
  if (scene.archetype === 'code_terminal') {
    const progressPct = Math.round(
      interpolate(frame, [10, dur * 0.78], [0, 100], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
    const lines = items.slice(0, 4);

    return (
      <div style={{ ...CARD_SURFACE, justifyContent: 'space-between', padding: '28px 28px' }}>
        <div
          style={{
            backgroundColor: '#19202E',
            borderRadius: 16,
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <DynamicIcon iconPath={scene.icon} size={26} color="#22D3EE" />
            <span style={{ fontSize: 21, fontWeight: 700, color: '#94A3B8' }}>
              {scene.badge_text || 'RINGKASAN INFORMASI'}
            </span>
          </div>
          <span
            style={{
              backgroundColor: '#22C55E',
              color: '#06121E',
              fontSize: 18,
              fontWeight: 900,
              padding: '6px 14px',
              borderRadius: 999,
            }}
          >
            TERSTRUKTUR ✓
          </span>
        </div>

        {/* Terminal Window */}
        <div
          style={{
            backgroundColor: '#0A0E16',
            border: '1.5px solid rgba(34, 211, 238, 0.35)',
            borderRadius: 22,
            padding: '22px 24px',
            fontFamily: 'Consolas, "Courier New", monospace',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
            <div style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#EF4444' }} />
            <div style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            <div style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#22C55E' }} />
          </div>

          {lines.map((line, idx) => {
            const revealStart = idx * Math.floor((dur * 0.55) / Math.max(1, lines.length));
            const charsVisible = Math.floor(
              interpolate(frame, [revealStart, revealStart + 24], [0, line.length], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            );
            return (
              <div key={idx} style={{ fontSize: 23, lineHeight: 1.4, color: '#E2E8F0' }}>
                <span style={{ color: '#22D3EE', fontWeight: 700 }}>$ </span>
                {line.slice(0, charsVisible)}
              </div>
            );
          })}
        </div>

        {/* Render Progress Footer */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 21,
              fontWeight: 700,
              color: '#94A3B8',
              marginBottom: 10,
            }}
          >
            <span>STATUS PROSES</span>
            <span style={{ color: '#22D3EE' }}>{progressPct}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: 16,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #0EA5E9 0%, #22D3EE 65%, #22C55E 100%)',
                borderRadius: 999,
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // 5. WAVEFORM ARCHETYPE
  if (scene.archetype === 'waveform') {
    const bars = Array.from({ length: 24 }, (_, i) => i);
    const pointList = items.slice(0, 3);

    return (
      <div style={{ ...CARD_SURFACE, justifyContent: 'space-between', padding: '32px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div
            style={{
              backgroundColor: '#1E293B',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 14,
              padding: '10px 20px',
              fontSize: 22,
              fontWeight: 800,
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <DynamicIcon iconPath={scene.icon} size={26} color="#22D3EE" />
            <span>{scene.badge_text || 'POIN UTAMA'}</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#22D3EE' }}>LIVE AUDIO</div>
        </div>

        {/* Animated Equalizer Bars */}
        <div
          style={{
            height: 170,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            backgroundColor: '#0C1018',
            borderRadius: 22,
            padding: '0 24px',
            border: '1px solid rgba(34, 211, 238, 0.25)',
          }}
        >
          {bars.map((i) => {
            const h = 28 + Math.abs(Math.sin(frame * 0.28 + i * 0.55)) * 104;
            return (
              <div
                key={i}
                style={{
                  width: 14,
                  height: h,
                  borderRadius: 999,
                  background: i % 2 === 0 ? '#22D3EE' : '#0284C7',
                }}
              />
            );
          })}
        </div>

        {/* Highlight Rows with Dynamic Icons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {pointList.map((pt, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: '#18202E',
                borderRadius: 16,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <DynamicIcon
                iconPath={itemIcons[idx]}
                size={26}
                color="#FACC15"
                fallbackLabel={`0${idx + 1}.`}
              />
              <span style={{ fontSize: 23, fontWeight: 700, color: '#F1F5F9', lineHeight: 1.3 }}>
                {pt}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 6. CHECKLIST + ANIMATED CURSOR CLICK CTA
  if (scene.archetype === 'checklist_cta') {
    const checkItems = items.slice(0, 4);
    const clickFrame = Math.floor(dur * 0.68);
    const isClicked = frame >= clickFrame;
    const cursorMove = spring({
      frame: Math.max(0, frame - (clickFrame - 20)),
      fps,
      config: { damping: 18, stiffness: 130 },
    });
    const cursorX = interpolate(cursorMove, [0, 1], [680, 260]);
    const cursorY = interpolate(cursorMove, [0, 1], [120, 430]);
    const btnScale =
      frame >= clickFrame && frame < clickFrame + 10
        ? interpolate(frame, [clickFrame, clickFrame + 5, clickFrame + 10], [1, 0.93, 1])
        : 1;

    return (
      <div style={{ ...CARD_SURFACE, justifyContent: 'space-between', padding: '34px 32px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {checkItems.map((item, idx) => {
            const checkedAt = Math.floor((idx + 1) * ((dur * 0.55) / checkItems.length));
            const isChecked = frame >= checkedAt;
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: isChecked ? 'rgba(34, 197, 94, 0.1)' : '#18202E',
                  border: isChecked
                    ? '1.5px solid #22C55E'
                    : '1.5px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: 18,
                  padding: '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 18, flex: 1 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: isChecked ? '#22C55E' : '#263042',
                      color: '#06121E',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {isChecked ? '✓' : ''}
                  </div>
                  <div style={{ fontSize: 25, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25 }}>
                    {item}
                  </div>
                </div>
                {itemIcons[idx] ? (
                  <DynamicIcon iconPath={itemIcons[idx]} size={28} color="#22C55E" />
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Green CTA Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 12 }}>
          <div
            style={{
              flex: 1,
              transform: `scale(${btnScale})`,
              backgroundColor: isClicked ? '#22C55E' : '#16A34A',
              color: '#052E16',
              borderRadius: 20,
              padding: '24px 28px',
              textAlign: 'center',
              fontSize: 30,
              fontWeight: 900,
              textTransform: 'uppercase',
              boxShadow: isClicked ? '0 0 36px rgba(34, 197, 94, 0.55)' : 'none',
            }}
          >
            ✓ {scene.cta_button || 'DAFTAR SEKARANG'}
          </div>
        </div>

        <MouseCursor
          x={cursorX}
          y={cursorY}
          clicking={frame >= clickFrame && frame <= clickFrame + 8}
        />
      </div>
    );
  }

  // 7. FOLLOW / OUTRO CARD
  const followClickFrame = Math.floor(dur * 0.45);
  const isFollowed = frame >= followClickFrame;
  const cursorGlide = spring({
    frame: Math.max(0, frame - (followClickFrame - 18)),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  return (
    <div style={{ ...CARD_SURFACE, justifyContent: 'space-between', padding: '36px 32px' }}>
      <div
        style={{
          backgroundColor: '#161E2C',
          border: '1.5px solid rgba(255, 255, 255, 0.12)',
          borderRadius: 26,
          padding: '28px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 86,
              height: 86,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #2563EB 0%, #22D3EE 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 900,
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            {scene.icon ? (
              <DynamicIcon iconPath={scene.icon} size={44} color="#FFFFFF" />
            ) : (
              'UBSI'
            )}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF' }}>
                {ig_handle || '@kuliahbsiaja'}
              </span>
              <span
                style={{
                  backgroundColor: '#38BDF8',
                  color: '#06121E',
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 15,
                  fontWeight: 900,
                }}
              >
                ✓
              </span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, color: '#94A3B8', marginTop: 4 }}>
              {nama_kampus} {kota ? `• ${kota}` : ''}
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: isFollowed ? '#22C55E' : '#22D3EE',
            color: '#06121E',
            borderRadius: 18,
            padding: '20px 24px',
            textAlign: 'center',
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          {isFollowed ? '✓ Diikuti • Simpan Info Ini' : scene.cta_button || 'Ikuti & Hubungi PMB'}
        </div>
      </div>

      {/* Contact Info Footer with Dynamic Icon */}
      <div
        style={{
          backgroundColor: 'rgba(34, 211, 238, 0.08)',
          border: '1.5px solid rgba(34, 211, 238, 0.3)',
          borderRadius: 20,
          padding: '22px 26px',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <DynamicIcon iconPath={itemIcons[0]} size={40} color="#22D3EE" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#FACC15' }}>
            LINK PENDAFTARAN &amp; WHATSAPP PMB
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#FFFFFF' }}>
            WA: {wa_pmb || '-'} | {link_pmb || 'https://pmbubsi.id'}
          </div>
        </div>
      </div>

      <MouseCursor
        x={interpolate(cursorGlide, [0, 1], [680, 440])}
        y={interpolate(cursorGlide, [0, 1], [80, 235])}
        clicking={frame >= followClickFrame && frame <= followClickFrame + 8}
      />
    </div>
  );
};

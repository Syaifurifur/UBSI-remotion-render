import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CaptionBox } from './components/CaptionBox';
import { MascotHost } from './components/MascotHost';
import { SceneVisuals } from './components/SceneVisuals';
import { StepRail } from './components/StepRail';
import { DarkExplainerProps, SceneData } from './types';

export const UbsiReels: React.FC<DarkExplainerProps> = ({
  nama_kampus,
  kota,
  wa_pmb,
  link_pmb,
  ig_handle,
  hasAudio,
  hasBgm,
  hasSfx,
  hasCustomMascot,
  scenes,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const safeScenes: SceneData[] =
    scenes && scenes.length > 0
      ? scenes
      : [
          {
            id: 'scene-1',
            category: 'INFORMASI KAMPUS',
            headline_white: 'KULIAH CERDAS',
            headline_accent: 'MASA DEPAN CERAH',
            archetype: 'hook',
            mascot_pose: 'wave',
            spoken_text: 'Informasi terbaru untuk mahasiswa dan calon mahasiswa UBSI.',
            items: ['Penerimaan Mahasiswa Baru UBSI'],
            startFrame: 0,
            durationFrames: durationInFrames,
            words: [],
          },
        ];

  const activeScene =
    safeScenes.find(
      (s) => frame >= s.startFrame && frame < s.startFrame + s.durationFrames
    ) || safeScenes[safeScenes.length - 1];

  const isHook = activeScene.archetype === 'hook';
  const accentColor = isHook ? '#FACC15' : '#22D3EE';
  const showStepRail =
    typeof activeScene.step_number === 'number' &&
    typeof activeScene.total_steps === 'number' &&
    activeScene.total_steps > 1;

  const isSpeaking =
    activeScene.words && activeScene.words.length > 0
      ? activeScene.words.some(
          (w) => frame >= w.startFrame && frame <= w.endFrame + 4
        )
      : frame < durationInFrames - 20;

  const outroStart = Math.max(0, durationInFrames - 90);
  const bgmVolume = (f: number) =>
    interpolate(f, [outroStart, durationInFrames], [0.11, 0.22], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0B0F17',
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: '#FFFFFF',
        padding: '64px 52px 48px 52px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      {/* Audio Layers */}
      {hasAudio ? <Audio src={staticFile('voiceover.mp3')} volume={1} /> : null}
      {hasBgm ? <Audio src={staticFile('bgm.wav')} loop volume={bgmVolume} /> : null}

      {hasSfx
        ? safeScenes.map((sc, idx) => {
            const ctaFrame =
              sc.archetype === 'checklist_cta'
                ? sc.startFrame + Math.floor(sc.durationFrames * 0.68)
                : sc.archetype === 'follow_outro'
                  ? sc.startFrame + Math.floor(sc.durationFrames * 0.45)
                  : -1;
            return (
              <React.Fragment key={`sfx-${sc.id}`}>
                {idx > 0 ? (
                  <Sequence from={sc.startFrame} durationInFrames={20}>
                    <Audio src={staticFile('sfx-whoosh.wav')} volume={0.22} />
                  </Sequence>
                ) : null}
                {ctaFrame >= 0 ? (
                  <Sequence from={ctaFrame} durationInFrames={24}>
                    <Audio src={staticFile('sfx-ding.wav')} volume={0.28} />
                  </Sequence>
                ) : null}
              </React.Fragment>
            );
          })
        : null}

      {/* Subtle Ambient Corner Glows */}
      <div
        style={{
          position: 'absolute',
          top: -180,
          right: -140,
          width: 580,
          height: 580,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(34, 211, 238, 0.13) 0%, rgba(34, 211, 238, 0) 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -160,
          left: -140,
          width: 540,
          height: 540,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.14) 0%, rgba(37, 99, 235, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* ZONA 1 & 2: TOP BAR + 2-TONE HEADLINE */}
      <div style={{ zIndex: 2 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: '0.1em',
              color: accentColor,
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: accentColor,
                display: 'inline-block',
              }}
            />
            {activeScene.category}
          </div>

          <div
            style={{
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: '#94A3B8',
              textTransform: 'uppercase',
            }}
          >
            {nama_kampus}
          </div>
        </div>

        <div
          style={{
            fontSize: 74,
            fontWeight: 900,
            lineHeight: 1.04,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
          }}
        >
          <div style={{ color: '#FFFFFF' }}>{activeScene.headline_white}</div>
          <div style={{ color: accentColor }}>{activeScene.headline_accent}</div>
        </div>
      </div>

      {/* ZONA 3: INTERACTIVE VISUAL STAGE + STEP RAIL */}
      <div
        style={{
          zIndex: 2,
          height: 820,
          display: 'flex',
          gap: 20,
          alignItems: 'stretch',
        }}
      >
        {showStepRail ? (
          <StepRail
            currentStep={activeScene.step_number || 1}
            totalSteps={activeScene.total_steps || 4}
          />
        ) : null}

        <div style={{ flex: 1, position: 'relative' }}>
          {safeScenes.map((sc) => (
            <Sequence
              key={sc.id}
              from={sc.startFrame}
              durationInFrames={sc.durationFrames}
              layout="none"
            >
              <SceneVisuals
                scene={sc}
                nama_kampus={nama_kampus}
                kota={kota}
                wa_pmb={wa_pmb}
                link_pmb={link_pmb}
                ig_handle={ig_handle}
              />
            </Sequence>
          ))}
        </div>
      </div>

      {/* ZONA 4: BOTTOM SPLIT (MASCOT HOST + KARAOKE CAPTION BOX) */}
      <div
        style={{
          zIndex: 2,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 22,
          height: 460,
        }}
      >
        <MascotHost
          pose={activeScene.mascot_pose}
          isSpeaking={isSpeaking}
          hasCustomMascot={hasCustomMascot}
        />

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 14,
            paddingBottom: 14,
          }}
        >
          <CaptionBox
            words={activeScene.words}
            globalFrame={frame}
            fallbackText={activeScene.spoken_text}
          />
          <div
            style={{
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: '#64748B',
              textTransform: 'uppercase',
              paddingRight: 8,
            }}
          >
            {nama_kampus} {kota ? `• ${kota}` : ''}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

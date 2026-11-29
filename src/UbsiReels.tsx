import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface SlideItem {
  slide?: number;
  judul_slide: string;
  isi_slide: string;
  saran_desain?: string;
}

export interface UbsiReelsProps {
  nama_kampus: string;
  kota: string;
  judul_topik: string;
  wa_pmb: string;
  link_pmb: string;
  hasAudio: boolean;
  durationInSeconds: number;
  slides: SlideItem[];
}

export const UbsiReels: React.FC<UbsiReelsProps> = ({
  nama_kampus,
  kota,
  judul_topik,
  wa_pmb,
  link_pmb,
  hasAudio,
  slides,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const safeSlides: SlideItem[] =
    slides && slides.length > 0
      ? slides
      : [
          {
            slide: 1,
            judul_slide: judul_topik || 'Informasi Kampus UBSI',
            isi_slide: 'Simak informasi terbaru untuk mahasiswa dan calon mahasiswa UBSI.',
          },
        ];

  const framesPerSlide = Math.max(1, durationInFrames / safeSlides.length);
  const currentSlideIndex = Math.min(
    safeSlides.length - 1,
    Math.floor(frame / framesPerSlide)
  );
  const slideLocalFrame = frame - currentSlideIndex * framesPerSlide;
  const currentSlide = safeSlides[currentSlideIndex];

  const cardEntrance = spring({
    frame: slideLocalFrame,
    fps,
    config: {
      damping: 14,
      stiffness: 120,
      mass: 0.8,
    },
  });

  const cardTranslateY = interpolate(cardEntrance, [0, 1], [60, 0]);
  const cardOpacity = interpolate(slideLocalFrame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const overallProgress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(155deg, #06183A 0%, #0D357A 52%, #1254B5 100%)',
        color: '#FFFFFF',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: '84px 64px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {hasAudio ? <Audio src={staticFile('voiceover.mp3')} /> : null}

      {/* Dekorasi lingkaran aksen latar */}
      <div
        style={{
          position: 'absolute',
          top: -180,
          right: -140,
          width: 560,
          height: 560,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(250, 204, 21, 0.22) 0%, rgba(250, 204, 21, 0) 70%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -200,
          left: -160,
          width: 620,
          height: 620,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.22) 0%, rgba(56, 189, 248, 0) 70%)',
        }}
      />

      {/* Header Identitas Kampus + Progress */}
      <div style={{ zIndex: 2 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 28,
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              borderRadius: 999,
              padding: '14px 28px',
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: 0.4,
            }}
          >
            {nama_kampus} {kota ? `• ${kota}` : ''}
          </div>

          <div
            style={{
              backgroundColor: '#FACC15',
              color: '#0A1F44',
              borderRadius: 999,
              padding: '12px 26px',
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            {currentSlideIndex + 1} / {safeSlides.length}
          </div>
        </div>

        {/* Progress Bar */}
        <div
          style={{
            width: '100%',
            height: 10,
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            overflow: 'hidden',
            marginBottom: 28,
          }}
        >
          <div
            style={{
              width: `${overallProgress}%`,
              height: '100%',
              backgroundColor: '#FACC15',
              borderRadius: 999,
            }}
          />
        </div>

        {/* Topik Utama */}
        <div
          style={{
            fontSize: 30,
            fontWeight: 600,
            color: '#BAE6FD',
            lineHeight: 1.35,
          }}
        >
          {judul_topik}
        </div>
      </div>

      {/* Kartu Konten Slide Aktif */}
      <div
        style={{
          zIndex: 2,
          transform: `translateY(${cardTranslateY}px)`,
          opacity: cardOpacity,
          backgroundColor: 'rgba(255, 255, 255, 0.97)',
          color: '#0F172A',
          borderRadius: 42,
          padding: '64px 56px',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.35)',
          borderTop: '14px solid #FACC15',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            backgroundColor: '#E0F2FE',
            color: '#0369A1',
            fontSize: 24,
            fontWeight: 800,
            padding: '10px 22px',
            borderRadius: 999,
            marginBottom: 28,
            textTransform: 'uppercase',
            letterSpacing: 1,
          }}
        >
          Poin {currentSlideIndex + 1}
        </div>

        <h1
          style={{
            margin: 0,
            marginBottom: 28,
            fontSize: 58,
            lineHeight: 1.18,
            fontWeight: 800,
            color: '#0B2457',
          }}
        >
          {currentSlide.judul_slide}
        </h1>

        <p
          style={{
            margin: 0,
            fontSize: 38,
            lineHeight: 1.48,
            fontWeight: 500,
            color: '#334155',
          }}
        >
          {currentSlide.isi_slide}
        </p>
      </div>

      {/* Footer CTA Kampus */}
      <div
        style={{
          zIndex: 2,
          backgroundColor: 'rgba(6, 24, 58, 0.72)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: 30,
          padding: '30px 40px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ fontSize: 26, fontWeight: 700, color: '#FACC15' }}>
          INFO PENDAFTARAN &amp; LAYANAN KAMPUS
        </div>
        <div style={{ fontSize: 30, fontWeight: 600, color: '#FFFFFF' }}>
          WhatsApp: {wa_pmb || '-'} | {link_pmb || 'https://pmbubsi.id'}
        </div>
      </div>
    </AbsoluteFill>
  );
};

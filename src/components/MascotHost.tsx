import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { MascotPose } from '../types';

interface MascotHostProps {
  pose: MascotPose;
  isSpeaking: boolean;
  hasCustomMascot: boolean;
}

export const MascotHost: React.FC<MascotHostProps> = ({
  pose,
  isSpeaking,
  hasCustomMascot,
}) => {
  const frame = useCurrentFrame();

  const breatheY = Math.sin(frame * 0.08) * 5;
  const speakBounce = isSpeaking ? Math.abs(Math.sin(frame * 0.45)) * -4 : 0;
  const mouthOpen = isSpeaking ? 4 + Math.abs(Math.sin(frame * 0.6)) * 9 : 2;
  const isBlinking = frame % 95 >= 91;
  const waveAngle =
    pose === 'wave'
      ? Math.sin(frame * 0.25) * 14
      : pose === 'happy'
        ? Math.sin(frame * 0.2) * 8
        : 0;

  if (hasCustomMascot) {
    const poseFile = `mascot/${pose}.png`;
    const speakTilt = isSpeaking ? Math.sin(frame * 0.25) * 1.4 : 0;
    const speakScale = isSpeaking ? 1 + Math.abs(Math.sin(frame * 0.4)) * 0.018 : 1;
    return (
      <div
        style={{
          width: 400,
          height: 510,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          transform: `translateY(${breatheY + speakBounce}px) rotate(${speakTilt}deg) scale(${speakScale})`,
          transformOrigin: 'bottom center',
        }}
      >
        <Img
          src={staticFile(poseFile)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.55))',
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        width: 380,
        height: 490,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        transform: `translateY(${breatheY + speakBounce}px)`,
      }}
    >
      <svg
        width="360"
        height="470"
        viewBox="0 0 360 470"
        style={{ overflow: 'visible', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.55))' }}
      >
        <defs>
          <radialGradient id="skinGrad" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFE5D4" />
            <stop offset="100%" stopColor="#F5BCA0" />
          </radialGradient>
          <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2D3748" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="jacketGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
          <linearGradient id="pantsGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="170" cy="452" rx="85" ry="12" fill="rgba(0,0,0,0.45)" />

        {/* Legs */}
        <rect x="128" y="346" width="32" height="90" rx="14" fill="url(#pantsGrad)" />
        <rect x="180" y="346" width="32" height="90" rx="14" fill="url(#pantsGrad)" />

        {/* Sneakers */}
        <rect x="120" y="422" width="46" height="24" rx="12" fill="#E2E8F0" />
        <rect x="174" y="422" width="46" height="24" rx="12" fill="#E2E8F0" />
        <rect x="120" y="438" width="46" height="8" rx="4" fill="#22D3EE" />
        <rect x="174" y="438" width="46" height="8" rx="4" fill="#22D3EE" />

        {/* Left Arm (Viewer's Left) */}
        <g
          transform={
            pose === 'wave'
              ? `rotate(${-130 + waveAngle} 112 246)`
              : pose === 'happy'
                ? `rotate(${-115 + waveAngle} 112 246)`
                : pose === 'think'
                  ? 'rotate(-42 112 246)'
                  : 'rotate(12 112 246)'
          }
        >
          <rect x="86" y="236" width="32" height="90" rx="16" fill="url(#jacketGrad)" />
          <circle cx="102" cy="332" r="15" fill="url(#skinGrad)" />
        </g>

        {/* Torso / Almamater UBSI Jacket */}
        <rect x="108" y="222" width="124" height="136" rx="34" fill="url(#jacketGrad)" />
        {/* Inner White Shirt & Cyan Collar */}
        <polygon points="150,222 190,222 170,296" fill="#F8FAFC" />
        <polygon points="150,222 162,222 170,256" fill="#22D3EE" />
        <polygon points="190,222 178,222 170,256" fill="#22D3EE" />
        {/* Campus Badge */}
        <rect x="186" y="264" width="28" height="16" rx="4" fill="#FACC15" />

        {/* Right Arm (Viewer's Right - Pointing / Gesturing) */}
        <g
          transform={
            pose === 'point'
              ? `rotate(${-68 + Math.sin(frame * 0.14) * 4} 228 246)`
              : pose === 'happy'
                ? `rotate(${-110 - waveAngle} 228 246)`
                : 'rotate(-14 228 246)'
          }
        >
          <rect x="220" y="236" width="32" height="92" rx="16" fill="url(#jacketGrad)" />
          <circle cx="236" cy="334" r="15" fill="url(#skinGrad)" />
          {pose === 'point' ? (
            <rect x="231" y="338" width="10" height="22" rx="5" fill="url(#skinGrad)" />
          ) : null}
        </g>

        {/* Neck */}
        <rect x="154" y="198" width="32" height="30" rx="12" fill="#F5BCA0" />

        {/* Ears */}
        <circle cx="92" cy="144" r="16" fill="#F5BCA0" />
        <circle cx="248" cy="144" r="16" fill="#F5BCA0" />

        {/* Chibi Head */}
        <rect x="94" y="54" width="152" height="154" rx="68" fill="url(#skinGrad)" />

        {/* Hair (Back + Bangs) */}
        <path
          d="M 88 128 C 84 62, 130 34, 172 34 C 216 34, 256 64, 252 128 C 242 96, 224 84, 198 86 C 184 98, 166 106, 146 92 C 122 104, 102 102, 88 128 Z"
          fill="url(#hairGrad)"
        />
        <path
          d="M 134 40 Q 170 18 206 42 Q 176 52 134 40 Z"
          fill="#1E293B"
        />

        {/* Eyebrows */}
        <path
          d={pose === 'think' ? 'M 122 110 Q 134 102 148 110' : 'M 122 112 Q 134 106 148 112'}
          stroke="#1E293B"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={pose === 'think' ? 'M 192 106 Q 204 100 218 106' : 'M 192 112 Q 204 106 218 112'}
          stroke="#1E293B"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Eyes */}
        {isBlinking ? (
          <>
            <path d="M 122 138 Q 135 144 148 138" stroke="#0F172A" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M 192 138 Q 205 144 218 138" stroke="#0F172A" strokeWidth="5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="135" cy="138" rx="14" ry="16" fill="#0F172A" />
            <ellipse cx="205" cy="138" rx="14" ry="16" fill="#0F172A" />
            <circle cx="140" cy="132" r="5" fill="#FFFFFF" />
            <circle cx="210" cy="132" r="5" fill="#FFFFFF" />
            <circle cx="130" cy="144" r="2.5" fill="#38BDF8" />
            <circle cx="200" cy="144" r="2.5" fill="#38BDF8" />
          </>
        )}

        {/* Blush */}
        <ellipse cx="116" cy="158" rx="11" ry="6" fill="rgba(244, 114, 182, 0.35)" />
        <ellipse cx="224" cy="158" rx="11" ry="6" fill="rgba(244, 114, 182, 0.35)" />

        {/* Nose */}
        <path d="M 168 148 Q 172 154 167 156" stroke="#D99B7E" strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* Mouth (Lip-Sync Animated) */}
        {isSpeaking ? (
          <ellipse
            cx="170"
            cy="174"
            rx="13"
            ry={interpolate(mouthOpen, [2, 13], [3, 10])}
            fill="#991B1B"
            stroke="#7F1D1D"
            strokeWidth="2"
          />
        ) : (
          <path
            d="M 156 172 Q 170 184 184 172"
            stroke="#9A3412"
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
};

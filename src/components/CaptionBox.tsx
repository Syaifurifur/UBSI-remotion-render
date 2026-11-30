import React from 'react';
import { WordTiming } from '../types';

interface CaptionBoxProps {
  words: WordTiming[];
  globalFrame: number;
  fallbackText: string;
}

const CHUNK_SIZE = 4;

export const CaptionBox: React.FC<CaptionBoxProps> = ({
  words,
  globalFrame,
  fallbackText,
}) => {
  if (!words || words.length === 0) {
    return (
      <div
        style={{
          width: 550,
          minHeight: 200,
          backgroundColor: '#141923',
          border: '1.5px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 28,
          padding: '32px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
        }}
      >
        <div
          style={{
            fontSize: 34,
            fontWeight: 800,
            lineHeight: 1.25,
            color: '#F8FAFC',
            textAlign: 'center',
            textTransform: 'uppercase',
          }}
        >
          {fallbackText.split(' ').slice(0, 6).join(' ')}
        </div>
      </div>
    );
  }

  let activeIdx = words.findIndex(
    (w) => globalFrame >= w.startFrame && globalFrame <= w.endFrame
  );

  if (activeIdx === -1) {
    for (let i = words.length - 1; i >= 0; i--) {
      if (globalFrame >= words[i].startFrame) {
        activeIdx = i;
        break;
      }
    }
  }

  if (activeIdx === -1) {
    activeIdx = 0;
  }

  const chunkIndex = Math.floor(activeIdx / CHUNK_SIZE);
  const chunkWords = words.slice(
    chunkIndex * CHUNK_SIZE,
    (chunkIndex + 1) * CHUNK_SIZE
  );

  return (
    <div
      style={{
        width: 550,
        minHeight: 210,
        backgroundColor: '#141923',
        border: '1.5px solid rgba(255, 255, 255, 0.11)',
        borderRadius: 28,
        padding: '32px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '10px 14px',
        }}
      >
        {chunkWords.map((w, idx) => {
          const absoluteIdx = chunkIndex * CHUNK_SIZE + idx;
          const isActive = absoluteIdx === activeIdx;
          return (
            <span
              key={`${absoluteIdx}-${w.text}`}
              style={{
                fontSize: 38,
                fontWeight: 900,
                lineHeight: 1.2,
                textTransform: 'uppercase',
                letterSpacing: '0.01em',
                color: isActive ? '#22D3EE' : '#F1F5F9',
                textShadow: isActive ? '0 0 18px rgba(34, 211, 238, 0.4)' : 'none',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

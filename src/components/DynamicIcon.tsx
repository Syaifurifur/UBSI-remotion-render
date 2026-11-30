import React from 'react';
import { Img, staticFile } from 'remotion';

interface DynamicIconProps {
  iconPath?: string;
  size?: number;
  color?: string;
  fallbackLabel?: string;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({
  iconPath,
  size = 32,
  color = '#22D3EE',
  fallbackLabel,
}) => {
  if (iconPath && iconPath.trim().length > 0) {
    return (
      <Img
        src={staticFile(iconPath.trim())}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          display: 'block',
          flexShrink: 0,
        }}
      />
    );
  }

  if (fallbackLabel) {
    return (
      <span
        style={{
          fontSize: Math.max(14, Math.round(size * 0.68)),
          fontWeight: 900,
          color,
          lineHeight: 1,
        }}
      >
        {fallbackLabel}
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
    </svg>
  );
};

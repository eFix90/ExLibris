import React from 'react';

interface IconProps {
  name: string;
  filled?: boolean;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const Icon: React.FC<IconProps> = ({
  name,
  filled = false,
  size = 22,
  className = '',
  style,
}) => (
  <span
    className={`material-symbols-rounded ${filled ? 'filled' : ''} ${className}`}
    style={{ fontSize: size, ...style }}
    aria-hidden="true"
  >
    {name}
  </span>
);

interface WavyDividerProps {
  color?: string;
  opacity?: number;
  style?: React.CSSProperties;
}

/**
 * Material 3 Expressive wavy divider line
 */
export const WavyDivider: React.FC<WavyDividerProps> = ({
  color = 'var(--md-outline)',
  opacity = 0.45,
  style,
}) => (
  <div
    style={{
      width: '100%',
      height: 12,
      overflow: 'hidden',
      opacity,
      ...style,
    }}
    aria-hidden="true"
  >
    <svg width="100%" height="12" preserveAspectRatio="none" viewBox="0 0 280 12">
      <path
        d="M0 6 Q 7 1, 14 6 T 28 6 T 42 6 T 56 6 T 70 6 T 84 6 T 98 6 T 112 6 T 126 6 T 140 6 T 154 6 T 168 6 T 182 6 T 196 6 T 210 6 T 224 6 T 238 6 T 252 6 T 266 6 T 280 6"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

interface WavyProgressProps {
  value?: number; // 0..100 for determinate, undefined for indeterminate
  color?: string;
  trackColor?: string;
  height?: number;
}

/**
 * Material 3 Expressive LinearWavyProgressIndicator (determinate + indeterminate)
 */
export const WavyProgressIndicator: React.FC<WavyProgressProps> = ({
  value,
  color = 'var(--md-primary)',
  trackColor = 'var(--md-surface-highest)',
  height = 14,
}) => {
  const isIndeterminate = value === undefined;
  const clamped = isIndeterminate ? 100 : Math.max(2, Math.min(100, value));

  const wavePath =
    'M0 7 Q 7 1.5, 14 7 T 28 7 T 42 7 T 56 7 T 70 7 T 84 7 T 98 7 T 112 7 T 126 7 T 140 7 T 154 7 T 168 7 T 182 7 T 196 7 T 210 7 T 224 7 T 238 7 T 252 7 T 266 7 T 280 7 T 294 7 T 308 7 T 322 7 T 336 7';

  return (
    <div
      role="progressbar"
      aria-valuenow={isIndeterminate ? undefined : Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{
        position: 'relative',
        width: '100%',
        height,
        display: 'flex',
        alignItems: 'center',
        gap: isIndeterminate || clamped >= 98 ? 0 : 6,
      }}
    >
      {/* Active wavy track (clean, no flat line underneath) */}
      <div
        style={{
          position: 'relative',
          width: `${clamped}%`,
          height,
          overflow: 'hidden',
          flexShrink: 0,
          transition: isIndeterminate ? undefined : 'width 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <svg
          width="336"
          height={height}
          viewBox="0 0 336 14"
          className={isIndeterminate ? 'wavy-indeterminate' : undefined}
          style={{ display: 'block' }}
        >
          <path
            d={wavePath}
            fill="none"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Inactive flat track starts cleanly AFTER the wavy segment (true M3 Expressive style) */}
      {!isIndeterminate && clamped < 98 && (
        <div
          style={{
            position: 'relative',
            flex: 1,
            height: 4,
            borderRadius: 999,
            background: trackColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          {/* M3E accessibility stop indicator dot */}
          <div
            style={{
              width: 4,
              height: 4,
              borderRadius: '50%',
              background: color,
            }}
          />
        </div>
      )}
    </div>
  );
};

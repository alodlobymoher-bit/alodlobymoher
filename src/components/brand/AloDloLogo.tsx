import React from 'react';

interface AloDloLogoProps {
  variant?: 'monogram' | 'lockup' | 'wordmark';
  tone?: 'dark' | 'light' | 'magenta';
  className?: string;
}

/**
 * Bespoke vector reproduction of the ALO DLO split-serif AD monogram
 * inspired directly by the signature magenta & obsidian carrier bag.
 */
export function AloDloLogo({
  variant = 'lockup',
  tone = 'dark',
  className = '',
}: AloDloLogoProps) {
  const fill =
    tone === 'light'
      ? '#FAF6F8'
      : tone === 'magenta'
        ? '#E6007A'
        : '#110C0F';

  if (variant === 'wordmark') {
    return (
      <span
        className={`inline-flex items-center gap-2.5 select-none ${className}`}
        aria-label="ALO DLO"
      >
        <SplitAdMonogramSvg fill={fill} className="h-7 w-auto" />
        <span
          className="font-editorial text-[13px] tracking-[0.34em] font-medium uppercase"
          style={{ color: fill }}
        >
          ALO DLO
        </span>
      </span>
    );
  }

  if (variant === 'monogram') {
    return (
      <span className={`inline-block select-none ${className}`} aria-label="ALO DLO Monogram">
        <SplitAdMonogramSvg fill={fill} className="h-full w-auto" showInnerWordmark />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex flex-col items-center select-none ${className}`}
      aria-label="ALO DLO"
    >
      <SplitAdMonogramSvg fill={fill} className="h-9 w-auto" showInnerWordmark />
    </span>
  );
}

function SplitAdMonogramSvg({
  fill,
  className = '',
  showInnerWordmark = true,
}: {
  fill: string;
  className?: string;
  showInnerWordmark?: boolean;
}) {
  const maskId = React.useId();

  return (
    <svg
      viewBox="0 0 240 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="AD ALO DLO"
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="240" height="130" fill="white" />
          {/* Horizontal split band right across the center of A and D */}
          <rect x="0" y="49" width="240" height="31" fill="black" />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`} fill={fill}>
        {/* High-contrast editorial serif A */}
        <path d="M62 12H73L109 116H118V119H84V116H94L84 86H47L36 116H47V119H18V116H27L62 12ZM64 25L49 77H81L64 25Z" />
        {/* High-contrast editorial serif D */}
        <path d="M126 12H165C199 12 222 33 222 65.5C222 98 199 119 165 119H126V116H137V15H126V12ZM154 16V115H164C189 115 203 97 203 65.5C203 34 189 16 164 16H154Z" />
      </g>

      {showInnerWordmark && (
        <text
          x="120"
          y="71"
          textAnchor="middle"
          fill={fill}
          style={{
            fontFamily: 'var(--font-sans), Arial, sans-serif',
            fontSize: '18.5px',
            fontWeight: 500,
            letterSpacing: '0.28em',
          }}
        >
          ALO DLO
        </text>
      )}
    </svg>
  );
}

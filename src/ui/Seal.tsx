/**
 * Dấu triện đỏ — decorative SVG seal placed in the top-right
 * corner of the result card. Static after initial reveal animation.
 */

export function Seal() {
  return (
    <svg
      className="seal"
      viewBox="0 0 100 100"
      width="84"
      height="84"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id="seal-grain" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="1.6" />
        </filter>
      </defs>
      <g fill="currentColor" stroke="currentColor" filter="url(#seal-grain)">
        <rect x="6" y="6" width="88" height="88" fill="none" strokeWidth="4" />
        <rect x="13" y="13" width="74" height="74" fill="none" strokeWidth="1.2" />
        <text
          x="50"
          y="72"
          textAnchor="middle"
          fontFamily="'Cormorant Garamond', 'Georgia', serif"
          fontSize="58"
          fontWeight="700"
          stroke="none"
        >
          法
        </text>
      </g>
    </svg>
  );
}

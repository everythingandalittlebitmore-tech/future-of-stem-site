/**
 * Orbit lines taken from the logo: rings, a dotted path and the four nodes.
 * Decoration only. Colours come from CSS (`color` for the lines, --n1 to --n4 for the nodes).
 */
export function Orbits({ className }: { className?: string }) {
  return (
    <svg className={`orbits${className ? ` ${className}` : ""}`} viewBox="0 0 640 640" fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor">
        <circle cx="320" cy="320" r="112" strokeWidth="2" />
        <circle cx="320" cy="320" r="196" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
        <ellipse cx="320" cy="320" rx="300" ry="244" strokeWidth="2" transform="rotate(-24 320 320)" />
        <circle cx="320" cy="320" r="16" strokeWidth="6" />
      </g>
      <g stroke="var(--node-line,currentColor)" strokeWidth="4">
        <circle cx="181" cy="181" r="19" fill="var(--n1)" />
        <circle cx="498" cy="238" r="15" fill="var(--n2)" />
        <circle cx="424" cy="556" r="21" fill="var(--n3)" />
        <circle cx="131" cy="372" r="13" fill="var(--n4)" />
      </g>
    </svg>
  );
}

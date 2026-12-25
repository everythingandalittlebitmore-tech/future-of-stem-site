/** The site's only two icons: an arrow for "goes somewhere" and a tick. Drawn with the logo's round line ends. */
export function Arrow({ size = 20, back = false }: { size?: number; back?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {back ? <path d="M17 10H4M9 5l-5 5 5 5" /> : <path d="M3 10h13M11 5l5 5-5 5" />}
    </svg>
  );
}

export function External({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M6 14L15 5M8 5h7v7" />
    </svg>
  );
}

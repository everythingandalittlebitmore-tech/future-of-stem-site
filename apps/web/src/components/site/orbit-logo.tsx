import Image from "next/image";

/** The home hero's orbit logo: the real mark on a halftone disc, with its nodes on orbit lines around it. */
export function OrbitLogo() {
  return (
    <div className="orbit-logo" aria-hidden="true">
      <svg viewBox="0 0 460 460" focusable="false">
        <defs>
          <pattern id="halftone" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#006b63" opacity=".26" /></pattern>
        </defs>
        <circle cx="239" cy="240" r="178" fill="#00453f" opacity=".5" />
        <circle cx="230" cy="230" r="178" fill="#fdf8ee" />
        <circle cx="230" cy="230" r="178" fill="url(#halftone)" />
        <circle cx="230" cy="230" r="196" fill="none" stroke="#fdf8ee" strokeWidth="3" strokeDasharray="2 11" strokeLinecap="round" opacity=".85" />
        <ellipse cx="230" cy="230" rx="222" ry="188" fill="none" stroke="#83d7cf" strokeWidth="2" opacity=".55" transform="rotate(-24 230 230)" />
        <g stroke="#16211f" strokeWidth="3">
          <circle cx="84" cy="88" r="15" fill="#83d7cf" /><circle cx="372" cy="92" r="13" fill="#d7a23a" /><circle cx="392" cy="352" r="16" fill="#d9001b" /><circle cx="104" cy="386" r="12" fill="#c8eee9" />
        </g>
        <g fill="#16211f"><circle cx="84" cy="88" r="4" /><circle cx="372" cy="92" r="3.6" /><circle cx="392" cy="352" r="4.4" /><circle cx="104" cy="386" r="3.4" /></g>
      </svg>
      <Image src="/fos-logo-mark.png" alt="" width={760} height={310} priority />
    </div>
  );
}

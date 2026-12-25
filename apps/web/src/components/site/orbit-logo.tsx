import Image from "next/image";

const nodes = [[84, 88, 15, "#83d7cf"], [372, 92, 13, "#d7a23a"], [392, 352, 16, "#d9001b"], [104, 386, 12, "#c8eee9"]] as const;

/**
 * The orbit logo: the real mark on a halftone disc, with its nodes on orbit lines around it.
 * On the home hero the nodes swing into place once as the page opens.
 */
export function OrbitLogo({ id = "halftone", priority = false }: { id?: string; priority?: boolean }) {
  return (
    <div className="orbit-logo" aria-hidden="true">
      <svg viewBox="0 0 460 460" focusable="false">
        <defs>
          <pattern id={id} width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#006b63" opacity=".26" /></pattern>
        </defs>
        <circle cx="239" cy="240" r="178" fill="#00453f" opacity=".5" />
        <circle cx="230" cy="230" r="178" fill="#fdf8ee" />
        <circle cx="230" cy="230" r="178" fill={`url(#${id})`} />
        <circle cx="230" cy="230" r="196" fill="none" stroke="#fdf8ee" strokeWidth="3" strokeDasharray="2 11" strokeLinecap="round" opacity=".85" />
        <ellipse cx="230" cy="230" rx="222" ry="188" fill="none" stroke="#83d7cf" strokeWidth="2" opacity=".55" transform="rotate(-24 230 230)" />
        {nodes.map(([x, y, r, fill]) => (
          <g key={fill} className="node"><circle cx={x} cy={y} r={r} fill={fill} stroke="#16211f" strokeWidth="3" /><circle cx={x} cy={y} r={r * 0.27} fill="#16211f" /></g>
        ))}
      </svg>
      <Image src="/fos-logo-mark.png" alt="" width={760} height={310} priority={priority} />
    </div>
  );
}

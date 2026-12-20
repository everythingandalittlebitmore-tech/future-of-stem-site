import Image from "next/image";
import { cn } from "@/lib/utils";

type OrionHeroMarkProps = {
  className?: string;
};

const logoNodes = [
  { name: "left", tone: "cyan", x: 41, y: 406.6, color: "#83d7cf" },
  { name: "upper", tone: "cyan", x: 501.8, y: 42.2, color: "#83d7cf" },
  { name: "lower", tone: "cyan", x: 618.6, y: 414.2, color: "#83d7cf" },
  { name: "right", tone: "red", x: 1072.1, y: 59.4, color: "#d9001b" },
] as const;

export function OrionHeroMark({ className }: OrionHeroMarkProps) {
  return (
    <div
      className={cn("fos-orion-hero relative aspect-[23/25] w-full max-w-[460px]", className)}
      aria-hidden="true"
    >
      <svg viewBox="0 0 460 500" className="absolute inset-0 h-full w-full" focusable="false">
        <defs>
          <pattern id="fos-orion-halftone" width="13" height="13" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.5" fill="#006b63" opacity="0.34" />
          </pattern>
          <pattern id="fos-orion-nebula" width="17" height="17" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="4" r="1.4" fill="#fff9ef" opacity="0.66" />
            <circle cx="12" cy="11" r="0.9" fill="#83d7cf" opacity="0.74" />
          </pattern>
          <clipPath id="fos-orion-halo-clip">
            <circle cx="230" cy="250" r="177" />
          </clipPath>
        </defs>

        {/* A circular field echoes the orbital construction of the original mark. */}
        <circle cx="237" cy="257" r="177" fill="#d9001b" opacity="0.18" />
        <circle cx="224" cy="244" r="180" fill="#d7a23a" opacity="0.27" />
        <circle cx="230" cy="250" r="177" fill="#fff9ef" opacity="0.95" />
        <rect
          x="52"
          y="72"
          width="356"
          height="356"
          fill="url(#fos-orion-halftone)"
          clipPath="url(#fos-orion-halo-clip)"
          opacity="0.4"
        />

        {/* Imperfect concentric paths add print texture without redrawing the logo. */}
        <g className="fos-orion-orbit" fill="none" strokeLinecap="round">
          <circle
            cx="230"
            cy="250"
            r="187"
            stroke="#fff9ef"
            strokeWidth="3"
            strokeDasharray="3 12"
            opacity="0.7"
          />
          <ellipse
            className="fos-orion-orbit-echo"
            cx="230"
            cy="250"
            rx="198"
            ry="169"
            stroke="#0f3531"
            strokeWidth="2"
            strokeDasharray="118 18 42 22"
            opacity="0.25"
            transform="rotate(-8 230 250)"
          />
          <ellipse
            cx="230"
            cy="250"
            rx="181"
            ry="191"
            stroke="#83d7cf"
            strokeWidth="3"
            strokeDasharray="9 18"
            opacity="0.38"
            transform="rotate(7 230 250)"
          />
        </g>
        <g className="fos-orion-orbit-spark">
          <circle cx="58" cy="205" r="7" fill="#fff9ef" stroke="#0f3531" strokeWidth="2" />
          <circle cx="61" cy="202" r="3.5" fill="#83d7cf" />
          <path d="M391 269h24" stroke="#d9001b" strokeWidth="3" strokeLinecap="round" opacity="0.72" />
        </g>

        {/* A quiet Orion frame; the canonical belt remains inside the logo. */}
        <g fill="none" stroke="#0f3531" strokeWidth="2" strokeLinecap="round" opacity="0.19">
          <path d="M103 81 204 125 351 104" strokeDasharray="4 9" />
          <path d="M103 81 91 185" />
          <path d="M351 104 375 176" />
          <path d="M89 316 126 445" />
          <path d="M370 298 356 437" />
          <path d="M126 445 239 467 356 437" strokeDasharray="5 10" />
        </g>
        <g fill="none" stroke="#83d7cf" strokeWidth="3" strokeLinecap="round" opacity="0.34">
          <path d="M107 85 207 129" />
          <path d="M354 108 378 179" />
          <path d="M130 448 242 470" />
        </g>
        <path d="M339 119 375 176" fill="none" stroke="#d9001b" strokeWidth="3" opacity="0.45" />

        {/* Four restrained anchor stars suggest Orion's shoulders and feet. */}
        <g className="fos-orion-star fos-orion-star-one">
          <circle className="fos-orion-star-glow" cx="103" cy="81" r="19" fill="#83d7cf" />
          <circle cx="103" cy="81" r="13" fill="#fff9ef" stroke="#0f3531" strokeWidth="2" />
          <circle cx="107" cy="78" r="8" fill="#83d7cf" opacity="0.7" />
          <circle cx="103" cy="81" r="3.5" fill="#0f3531" />
        </g>
        <g className="fos-orion-star fos-orion-star-two fos-orion-desktop-detail">
          <circle className="fos-orion-star-glow" cx="351" cy="104" r="17" fill="#d7a23a" />
          <circle cx="351" cy="104" r="11" fill="#fff9ef" stroke="#0f3531" strokeWidth="2" />
          <circle cx="355" cy="101" r="6.5" fill="#d7a23a" opacity="0.86" />
          <circle cx="351" cy="104" r="3" fill="#0f3531" />
        </g>
        <g className="fos-orion-star fos-orion-star-three fos-orion-desktop-detail">
          <circle className="fos-orion-star-glow" cx="126" cy="445" r="16" fill="#83d7cf" />
          <circle cx="126" cy="445" r="10" fill="#fff9ef" stroke="#0f3531" strokeWidth="2" />
          <circle cx="130" cy="442" r="5.5" fill="#83d7cf" opacity="0.76" />
          <circle cx="126" cy="445" r="2.5" fill="#0f3531" />
        </g>
        <g className="fos-orion-star fos-orion-star-two">
          <circle className="fos-orion-star-glow" cx="356" cy="437" r="18" fill="#d9001b" />
          <circle cx="356" cy="437" r="12" fill="#fff9ef" stroke="#0f3531" strokeWidth="2" />
          <circle cx="360" cy="434" r="7" fill="#d9001b" opacity="0.68" />
          <circle cx="356" cy="437" r="3" fill="#0f3531" />
        </g>

        {/* Orion's sword and nebula become a loose stippled print field. */}
        <g className="fos-orion-nebula">
          <path
            d="M208 305C231 290 264 293 278 316c14 25 1 54-28 74-25 17-54 11-65-12-13-27-1-57 23-73Z"
            fill="#006b63"
            opacity="0.13"
          />
          <path
            d="M198 315C222 296 260 298 277 321 292 342 281 374 252 393 225 410 191 398 181 373c-8-22-3-41 17-58Z"
            fill="url(#fos-orion-nebula)"
            opacity="0.76"
          />
          <path
            d="M231 291 235 326 239 361 244 399"
            fill="none"
            stroke="#0f3531"
            strokeWidth="2"
            strokeDasharray="3 8"
            opacity="0.23"
          />
          <circle cx="235" cy="326" r="5" fill="#d7a23a" opacity="0.72" />
          <circle cx="239" cy="361" r="4" fill="#83d7cf" opacity="0.9" />
        </g>

        {/* Sparse registration marks add the site's hand-built field-journal texture. */}
        <g fill="#0f3531" opacity="0.24">
          <circle cx="61" cy="129" r="2" />
          <circle cx="397" cy="153" r="2.5" />
          <circle cx="69" cy="374" r="1.8" />
          <circle cx="399" cy="361" r="1.8" />
          <circle cx="188" cy="58" r="2" />
          <circle cx="288" cy="67" r="1.5" />
        </g>
        <g fill="none" stroke="#0f3531" strokeWidth="1.5" opacity="0.22">
          <circle cx="61" cy="129" r="8" strokeDasharray="2 5" />
          <circle cx="399" cy="361" r="9" strokeDasharray="2 5" />
        </g>
      </svg>

      <div className="fos-orion-logo-lockup absolute left-1/2 top-[47%] w-[74%] -translate-x-1/2 -translate-y-1/2">
        <svg
          viewBox="0 0 1114 455"
          preserveAspectRatio="xMidYMid meet"
          className="fos-orion-logo-nodes absolute inset-0 h-full w-full overflow-visible"
          focusable="false"
        >
          {logoNodes.map((node) => (
            <g key={node.name} data-orion-logo-node={node.name} data-tone={node.tone}>
              <g className="fos-orion-logo-node-glow">
                <circle cx={node.x} cy={node.y} r="36" fill={node.color} />
              </g>
              <g className="fos-orion-logo-node-ring">
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="30"
                  fill="none"
                  stroke={node.color}
                  strokeWidth="3"
                />
              </g>
            </g>
          ))}
        </svg>
        <Image
          src="/fos-logo-mark.png"
          alt=""
          width={1114}
          height={455}
          sizes="(min-width: 1024px) 340px, (min-width: 768px) 310px, 280px"
          className="fos-orion-logo relative z-10 block h-auto w-full object-contain"
          priority
        />
      </div>
    </div>
  );
}

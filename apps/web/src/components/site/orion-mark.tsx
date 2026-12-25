"use client";

import { useRef } from "react";

/** The four stars, placed on Orion's shoulders and feet. `extra` ones only show where there's room. */
const stars = [
  { x: 103, y: 81, glow: 19, r: 13, dot: 3.5, fill: "#83d7cf" },
  { x: 351, y: 104, glow: 17, r: 11, dot: 3, fill: "#d7a23a", extra: true },
  { x: 126, y: 445, glow: 16, r: 10, dot: 2.5, fill: "#83d7cf", extra: true },
  { x: 356, y: 437, glow: 18, r: 12, dot: 3, fill: "#d9001b" },
] as const;

/** The ends of the F-O-S mark, which light up on hover. */
const ends = [[41, 406.5, 23.3, "#83d7cf"], [501.7, 42.4, 24.5, "#83d7cf"], [618.7, 414.2, 22.7, "#83d7cf"], [1072, 59.6, 23, "#d9001b"]] as const;

/** The F, O and S as shapes, so they're in the page itself and can't arrive late. Traced from fos-logo-mark.png. */
export function Letters() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="#000" strokeWidth="14.5">
        <path d="M113 383 271 328.5M409 291 482 265M628 210.5 663 197.5M840 139 1002 83.5M514 96.5 535 160M583 312 601.5 369" />
        <circle cx="555" cy="236" r="73.5" strokeWidth="17.5" />
      </g>
      <circle cx="555.5" cy="236.5" r="22" fill="#000" />
      {ends.map(([x, y, r, glow]) => <circle key={x} cx={x} cy={y} r={r} fill={glow === "#d9001b" ? "#c90809" : "#000"} />)}
      <path stroke="#027fa2" strokeWidth="30" d="M400 162H316V302M316 231H377M806 174.5C793.4 164.6 779.6 159.2 765.3 158.9 739.9 158.9 719.2 174.4 719.4 196 720.3 217.5 737.3 226.1 769.5 233.5 797.3 240.2 813.5 250.1 814.6 271.2 813.4 294.4 793.3 309.2 765.4 309.8 746.6 309.7 729.3 302.8 714.1 288.9" />
    </g>
  );
}

/**
 * The live site's Orion logo: the F-O-S mark on a dotted disc, with offset red and gold edges, dashed orbits and four stars.
 * On Home the stars swing into place once (`swirl`). Hovering lights it up, and so does a tap on a phone.
 */
export function OrionMark({ id = "orion", swirl = false }: { id?: string; swirl?: boolean }) {
  const mark = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const tap = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") return;
    window.clearTimeout(timer.current);
    mark.current?.classList.add("lit");
    timer.current = window.setTimeout(() => mark.current?.classList.remove("lit"), 1200);
  };
  return (
    <div ref={mark} className={swirl ? "orion swirl" : "orion"} aria-hidden="true" onPointerDown={tap}>
      <svg viewBox="0 0 460 500" focusable="false">
        <defs>
          <pattern id={`${id}-dots`} width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.5" fill="#006b63" opacity=".34" /></pattern>
          <pattern id={`${id}-nebula`} width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1.4" fill="#fff9ef" opacity=".66" /><circle cx="12" cy="11" r=".9" fill="#83d7cf" opacity=".74" /></pattern>
        </defs>

        <circle cx="237" cy="257" r="177" fill="#d9001b" opacity=".18" />
        <circle cx="224" cy="244" r="180" fill="#d7a23a" opacity=".27" />
        <circle cx="230" cy="250" r="177" fill="#fff9ef" opacity=".95" />
        <circle cx="230" cy="250" r="177" fill={`url(#${id}-dots)`} opacity=".4" />

        <g fill="none" strokeLinecap="round">
          <circle cx="230" cy="250" r="187" stroke="#fff9ef" strokeWidth="3" strokeDasharray="3 12" opacity=".7" />
          <ellipse className="echo" cx="230" cy="250" rx="198" ry="169" stroke="#0f3531" strokeWidth="2" strokeDasharray="118 18 42 22" />
          <ellipse cx="230" cy="250" rx="181" ry="191" stroke="#83d7cf" strokeWidth="3" strokeDasharray="9 18" opacity=".38" transform="rotate(7 230 250)" />
        </g>
        <g className="spark">
          <circle cx="58" cy="205" r="7" fill="#fff9ef" stroke="#0f3531" strokeWidth="2" />
          <circle cx="61" cy="202" r="3.5" fill="#83d7cf" />
          <path d="M391 269h24" stroke="#d9001b" strokeWidth="3" strokeLinecap="round" opacity=".72" />
        </g>

        <g className="lines" fill="none" strokeLinecap="round">
          <g stroke="#0f3531" strokeWidth="2" opacity=".19">
            <path d="M103 81 204 125 351 104" strokeDasharray="4 9" />
            <path d="M103 81 91 185M351 104 375 176M89 316 126 445M370 298 356 437" />
            <path d="M126 445 239 467 356 437" strokeDasharray="5 10" />
          </g>
          <path d="M107 85 207 129M354 108 378 179M130 448 242 470" stroke="#83d7cf" strokeWidth="3" opacity=".34" />
          <path d="M339 119 375 176" stroke="#d9001b" strokeWidth="3" opacity=".45" />
        </g>

        {stars.map((star) => (
          <g key={star.x} className={"extra" in star ? "star extra" : "star"}>
            <g className="breath">
              <circle className="glow" cx={star.x} cy={star.y} r={star.glow} fill={star.fill} />
              <circle cx={star.x} cy={star.y} r={star.r} fill="#fff9ef" stroke="#0f3531" strokeWidth="2" />
              <circle cx={star.x + 4} cy={star.y - 3} r={star.r * 0.6} fill={star.fill} opacity=".75" />
              <circle cx={star.x} cy={star.y} r={star.dot} fill="#0f3531" />
            </g>
          </g>
        ))}

        <g className="nebula">
          <path d="M208 305C231 290 264 293 278 316c14 25 1 54-28 74-25 17-54 11-65-12-13-27-1-57 23-73Z" fill="#006b63" opacity=".13" />
          <path d="M198 315C222 296 260 298 277 321 292 342 281 374 252 393 225 410 191 398 181 373c-8-22-3-41 17-58Z" fill={`url(#${id}-nebula)`} opacity=".76" />
          <path d="M231 291 235 326 239 361 244 399" fill="none" stroke="#0f3531" strokeWidth="2" strokeDasharray="3 8" opacity=".23" />
          <circle cx="235" cy="326" r="5" fill="#d7a23a" opacity=".72" />
          <circle cx="239" cy="361" r="4" fill="#83d7cf" opacity=".9" />
        </g>
        <g fill="#0f3531" opacity=".24">
          <circle cx="61" cy="129" r="2" /><circle cx="397" cy="153" r="2.5" /><circle cx="69" cy="374" r="1.8" /><circle cx="399" cy="361" r="1.8" /><circle cx="188" cy="58" r="2" /><circle cx="288" cy="67" r="1.5" />
        </g>
        <g fill="none" stroke="#0f3531" strokeWidth="1.5" strokeDasharray="2 5" opacity=".22"><circle cx="61" cy="129" r="8" /><circle cx="399" cy="361" r="9" /></g>

        <g className="letters">
          {ends.map(([x, y, , glow]) => (
            <g key={x}>
              <circle className="glow" cx={x} cy={y} r="36" fill={glow} />
              <circle className="ring" cx={x} cy={y} r="30" fill="none" stroke={glow} strokeWidth="3" />
            </g>
          ))}
          <Letters />
        </g>
      </svg>
    </div>
  );
}

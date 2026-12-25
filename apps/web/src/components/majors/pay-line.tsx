import type { CSSProperties } from "react";

const LOW = 30_000;
const HIGH = 140_000;
const at = (value: number) => `${((value - LOW) / (HIGH - LOW)) * 100}%`;
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** Median pay early on and mid-career, on one line, with every other group of STEM majors marked faintly behind it. */
export function PayLine({ early, mid, others }: { early: number; mid: number; others: readonly number[] }) {
  return (
    <div className="pay-line" style={{ "--from": at(early), "--to": at(mid) } as CSSProperties}>
      <dl>
        <div className="early"><dt>Ages 22 to 27</dt><dd>{money.format(early)}</dd></div>
        <div className="mid"><dt>Ages 35 to 45</dt><dd>{money.format(mid)}</dd></div>
      </dl>
      <div className="track" aria-hidden="true">
        {others.map((value, index) => <i key={index} style={{ left: at(value) }} />)}
        <b /><span className="node one" /><span className="node two" />
      </div>
      <div className="scale" aria-hidden="true">
        {[40, 60, 80, 100, 120].map((value) => <span key={value} style={{ left: at(value * 1000) }}>${value}k</span>)}
      </div>
    </div>
  );
}

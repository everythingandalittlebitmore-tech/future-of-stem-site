/** One 45-minute class period drawn to scale, with a mark every five minutes. */
export function ClassPeriod() {
  return (
    <div className="period">
      <div className="bars">
        <p className="a"><b>About 30&nbsp;min</b> <span>The talk</span></p>
        <p className="b"><b>About 15&nbsp;min</b> <span>Questions</span></p>
      </div>
      <div className="ruler" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => <i key={index} className={index % 3 === 0 ? "major" : undefined}><span>{index % 3 === 0 ? index * 5 : ""}</span></i>)}
      </div>
    </div>
  );
}

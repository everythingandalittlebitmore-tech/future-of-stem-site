/** One 45-minute class period drawn to scale, with a mark every five minutes. */
export function ClassPeriod({ talk, questions }: { talk: string; questions: string }) {
  return (
    <div className="period">
      <div className="bars">
        <p className="a"><small>About</small> <b>30 min</b> <span>The talk</span></p>
        <p className="b"><small>About</small> <b>15 min</b> <span>Questions</span></p>
      </div>
      <div className="ruler" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => <i key={index} className={index % 3 === 0 ? "major" : undefined}><span>{index % 3 === 0 ? index * 5 : ""}</span></i>)}
      </div>
      <div className="notes">
        <p>{talk}</p>
        <p>{questions}</p>
      </div>
    </div>
  );
}

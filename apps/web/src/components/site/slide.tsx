import { OrionMark } from "@/components/site/orion-mark";

/** The talk's opening slide, set in our own type so it stays sharp and readable at any size. */
export function Slide() {
  return (
    <div className="slide dark">
      <h2 className="name">What we wish we knew</h2>
      <OrionMark id="slide" />
    </div>
  );
}

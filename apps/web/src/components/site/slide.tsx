import { OrbitLogo } from "@/components/site/orbit-logo";

/** The talk's opening slide, set in our own type so it stays sharp and readable at any size. */
export function Slide({ heading = false }: { heading?: boolean }) {
  const Title = heading ? "h2" : "p";
  return (
    <div className="slide dark">
      <div className="words">
        <Title className="name">What we wish we knew</Title>
        <p>From current STEM students to the next ones walking in.</p>
      </div>
      <OrbitLogo id="slide-dots" />
    </div>
  );
}

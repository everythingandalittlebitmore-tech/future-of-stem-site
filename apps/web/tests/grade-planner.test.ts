import { describe, expect, it } from "vitest";
import { calculatePointsPlan, createPointsPlannerDraft, type PointsPlannerDraft } from "@/lib/grade-planner";

function draft(overrides: Partial<PointsPlannerDraft> = {}): PointsPlannerDraft {
  return { ...createPointsPlannerDraft(new Date("2026-08-02T12:00:00.000Z")), simplePointsConfirmed: true, earnedPoints: 342, gradedPossiblePoints: 410, remainingPossiblePoints: 290, targetPercent: 80, ...overrides };
}

describe("points-only Grade Planner", () => {
  it("calculates current, bounds, target requirement, and hypothetical values", () => {
    const result = calculatePointsPlan(draft({ hypotheticalRemainingPoints: 228 }));
    expect(result.status).toBe("ready");
    expect(result.actualPercent).toBeCloseTo(83.4146341463, 10);
    expect(result.minimumFinalPercent).toBeCloseTo(48.8571428571, 10);
    expect(result.maximumFinalPercent).toBeCloseTo(90.2857142857, 10);
    expect(result.requiredRemainingPoints).toBeCloseTo(218, 10);
    expect(result.requiredRemainingAveragePercent).toBeCloseTo(75.1724137931, 10);
    expect(result.hypotheticalFinalPercent).toBeCloseTo(81.4285714286, 10);
    expect(result.outcome).toBe("needed");
  });

  it("uses unrounded values at secured and impossible boundaries", () => {
    const exact = calculatePointsPlan(draft({ earnedPoints: 80, gradedPossiblePoints: 100, remainingPossiblePoints: 20, targetPercent: 75 }));
    expect(exact.outcome).toBe("needed");
    expect(exact.requiredRemainingPoints).toBe(10);
    expect(exact.requiredRemainingAveragePercent).toBe(50);

    const secured = calculatePointsPlan(draft({ earnedPoints: 80, gradedPossiblePoints: 100, remainingPossiblePoints: 20, targetPercent: 66.6666666666 }));
    expect(secured.outcome).toBe("secured");

    const impossible = calculatePointsPlan(draft({ earnedPoints: 50, gradedPossiblePoints: 100, remainingPossiblePoints: 10, targetPercent: 90 }));
    expect(impossible.outcome).toBe("impossible");
    expect(impossible.requiredRemainingAveragePercent).toBeGreaterThan(100);
  });

  it("handles no remaining work without division by zero", () => {
    const secured = calculatePointsPlan(draft({ earnedPoints: 90, gradedPossiblePoints: 100, remainingPossiblePoints: 0, targetPercent: 90 }));
    expect(secured.outcome).toBe("secured");
    expect(secured.requiredRemainingAveragePercent).toBeNull();
    const impossible = calculatePointsPlan(draft({ earnedPoints: 89, gradedPossiblePoints: 100, remainingPossiblePoints: 0, targetPercent: 90 }));
    expect(impossible.outcome).toBe("impossible");
    expect(impossible.requiredRemainingAveragePercent).toBeNull();
  });

  it("never lets a hypothetical value change Actual", () => {
    const withoutScenario = calculatePointsPlan(draft());
    const withScenario = calculatePointsPlan(draft({ hypotheticalRemainingPoints: 0 }));
    const withPerfectScenario = calculatePointsPlan(draft({ hypotheticalRemainingPoints: 290 }));
    expect(withScenario.actualPercent).toBe(withoutScenario.actualPercent);
    expect(withPerfectScenario.actualPercent).toBe(withoutScenario.actualPercent);
    expect(withScenario.hypotheticalFinalPercent).toBe(withScenario.minimumFinalPercent);
    expect(withPerfectScenario.hypotheticalFinalPercent).toBe(withPerfectScenario.maximumFinalPercent);
  });

  it("blocks incomplete, unsupported, and extra-credit-shaped inputs", () => {
    expect(calculatePointsPlan(draft({ simplePointsConfirmed: false })).status).toBe("blocked");
    expect(calculatePointsPlan(draft({ earnedPoints: null })).issues).toContain("Enter points earned on graded work.");
    expect(calculatePointsPlan(draft({ gradedPossiblePoints: 0 })).status).toBe("blocked");
    expect(calculatePointsPlan(draft({ earnedPoints: 101, gradedPossiblePoints: 100 })).status).toBe("blocked");
    expect(calculatePointsPlan(draft({ hypotheticalRemainingPoints: 291 })).status).toBe("blocked");
  });

  it("treats the LMS value as a comparison with a display tolerance", () => {
    const actual = calculatePointsPlan(draft()).actualPercent!;
    expect(calculatePointsPlan(draft({ lmsDisplayedPercent: actual + 0.05 })).discrepancy.status).toBe("within-display-tolerance");
    expect(calculatePointsPlan(draft({ lmsDisplayedPercent: actual + 0.051 })).discrepancy.status).toBe("different");
    expect(calculatePointsPlan(draft({ lmsDisplayedPercent: 10 })).actualPercent).toBe(actual);
  });
});

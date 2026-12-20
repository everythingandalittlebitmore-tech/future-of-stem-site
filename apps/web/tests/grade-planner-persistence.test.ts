import { describe, expect, it } from "vitest";
import { clearGradePlannerData, createPointsPlannerDraft, GRADE_PLANNER_LEGACY_STORAGE_KEYS, GRADE_PLANNER_STORAGE_KEY, loadGradePlannerDraft, saveGradePlannerDraft, type StorageLike } from "@/lib/grade-planner";

class MemoryStorage implements StorageLike {
  values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

describe("Grade Planner local persistence", () => {
  it("saves and restores only the strict bounded preview draft", () => {
    const storage = new MemoryStorage();
    const draft = { ...createPointsPlannerDraft(new Date("2026-08-02T12:00:00.000Z")), courseName: "CHEM 101", simplePointsConfirmed: true, earnedPoints: 72, gradedPossiblePoints: 80, remainingPossiblePoints: 20, targetPercent: 90 };
    expect(saveGradePlannerDraft(draft, storage)).toEqual({ status: "saved" });
    expect(loadGradePlannerDraft(storage)).toEqual({ status: "restored", draft });
  });

  it("removes malformed and oversized saved values safely", () => {
    const malformed = new MemoryStorage();
    malformed.setItem(GRADE_PLANNER_STORAGE_KEY, "not json");
    expect(loadGradePlannerDraft(malformed).status).toBe("invalid");
    expect(malformed.getItem(GRADE_PLANNER_STORAGE_KEY)).toBeNull();

    const oversized = new MemoryStorage();
    oversized.setItem(GRADE_PLANNER_STORAGE_KEY, "x".repeat(64_001));
    expect(loadGradePlannerDraft(oversized).status).toBe("invalid");
    expect(oversized.getItem(GRADE_PLANNER_STORAGE_KEY)).toBeNull();
  });

  it("reports unavailable and quota-limited storage without throwing", () => {
    const draft = createPointsPlannerDraft(new Date("2026-08-02T12:00:00.000Z"));
    const unavailable: StorageLike = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
    expect(saveGradePlannerDraft(draft, unavailable).status).toBe("unavailable");
    expect(loadGradePlannerDraft(unavailable).status).toBe("invalid");
    const quota: StorageLike = { getItem() { return null; }, setItem() { throw { name: "QuotaExceededError" }; }, removeItem() {} };
    expect(saveGradePlannerDraft(draft, quota).status).toBe("quota_exceeded");
  });

  it("clears current and prototype Grade Planner keys but preserves unrelated data", () => {
    const storage = new MemoryStorage();
    storage.setItem(GRADE_PLANNER_STORAGE_KEY, "current");
    GRADE_PLANNER_LEGACY_STORAGE_KEYS.forEach((key) => storage.setItem(key, "legacy"));
    storage.setItem("unrelated", "keep");
    clearGradePlannerData(storage);
    expect(storage.getItem(GRADE_PLANNER_STORAGE_KEY)).toBeNull();
    GRADE_PLANNER_LEGACY_STORAGE_KEYS.forEach((key) => expect(storage.getItem(key)).toBeNull());
    expect(storage.getItem("unrelated")).toBe("keep");
  });
});

import { describe, it, expect } from "vitest";
import { prob } from "../src/lib/math";
import { simulate } from "../src/lib/simulator";
describe("математика", () => {
  it("p = A/B·(1−edge)", () => expect(prob(5000, 10000)).toBeCloseTo(0.475));
  it("верхний зажим 95%, нижнего нет", () => {
    expect(prob(200, 100)).toBe(0.95);
    expect(prob(1, 1000000)).toBeCloseTo(0.00000095, 9);
  });
  it("RTP = 95% даже для очень дорогой цели", () =>
    expect((prob(55, 9500) * 9500) / 55).toBeCloseTo(0.95));
  it("Монте-Карло: p в 99% интервале, RTP ≈ 0.95", () => {
    const r = simulate(5500, 16000, 1_000_000, 7);
    expect(r.p).toBeGreaterThanOrEqual(r.ci99[0]);
    expect(r.p).toBeLessThanOrEqual(r.ci99[1]);
    expect(r.mean / r.a).toBeCloseTo(0.95, 1);
  });
});

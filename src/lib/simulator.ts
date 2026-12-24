import { prob, wilson } from "./math";
export function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Монте-Карло: проверка модели (не влияет на реальные выигрыши) */
export function simulate(a: number, b: number, N: number, seed = 42) {
  const p = prob(a, b),
    r = mulberry(seed),
    pts = [...Array(41)].map((_, k) => Math.round(100 * (N / 100) ** (k / 40)));
  let w = 0,
    mean = 0,
    m2 = 0,
    ci = 0;
  const cp: [number, number][] = [];
  for (let i = 1; i <= N; i++) {
    const x = r() < p ? b : 0;
    if (x) w++;
    const d = x - mean;
    mean += d / i;
    m2 += d * (x - mean); // алгоритм Уэлфорда
    if (i === pts[ci]) {
      cp.push([i, w / i]);
      ci++;
    }
  }
  return {
    a,
    b,
    p,
    N,
    ep: w / N,
    ci95: wilson(w, N, 1.96),
    ci99: wilson(w, N, 2.576),
    z: (w - N * p) / Math.sqrt(N * p * (1 - p)),
    mean,
    variance: m2 / (N - 1),
    cp,
  };
}

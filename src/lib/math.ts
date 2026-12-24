export const EDGE = 0.05;
/** p = (A / B) · (1 − EDGE), сверху ограничено 95%. Нижней границы нет: иначе RTP превысит 95% и сайт уйдёт в минус */
export const prob = (a: number, b: number) => Math.min(0.95, (a / b) * (1 - EDGE));
/** Доверительный интервал Уилсона (z = 1.96 → 95%, 2.576 → 99%) */
export function wilson(w: number, n: number, z: number): [number, number] {
  const ph = w / n,
    z2 = z * z,
    d = 1 + z2 / n,
    c = (ph + z2 / (2 * n)) / d,
    m = (z * Math.sqrt((ph * (1 - ph)) / n + z2 / (4 * n * n))) / d;
  return [c - m, c + m];
}

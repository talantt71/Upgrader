export const fmt = (c: number) =>
  "◈ " + (c / 100).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// для очень малых шансов добавляем знаки, чтобы не писать 0.00%
export const pct = (x: number, d = 2) =>
  (x * 100).toFixed(x > 0 && x * 100 < 10 ** -d ? d + 3 : d) + "%";

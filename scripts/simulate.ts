import { simulate } from "../src/lib/simulator";
const [a = "5500", b = "16000", n = "1000000", seed = "42"] = process.argv.slice(2);
const { cp, ...r } = simulate(+a, +b, +n, +seed);
console.log(
  r,
  Math.abs(r.z) < 1.96
    ? "OK: теория согласуется с симуляцией"
    : "|z| >= 1.96 (бывает в 5% запусков)",
);

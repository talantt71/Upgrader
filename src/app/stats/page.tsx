"use client";
import { useState } from "react";
import { SKINS } from "@/lib/skins";
import { simulate } from "@/lib/simulator";
import { fmt, pct } from "@/lib/format";
type Res = ReturnType<typeof simulate> & { ms: number };
function Chart({ cp, p, N }: { cp: [number, number][]; p: number; N: number }) {
  const W = 600,
    H = 240,
    L = 44,
    T = 10,
    B = 26,
    lo = Math.max(0, p - 0.12),
    hi = Math.min(1, p + 0.12);
  const X = (n: number) => L + ((Math.log10(n) - 2) / (Math.log10(N) - 2)) * (W - L - 10);
  const Y = (v: number) => T + (1 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (H - T - B);
  const sd = (n: number) => 1.96 * Math.sqrt((p * (1 - p)) / n),
    ns = cp.map((c) => c[0]);
  const poly = ns
    .map((n) => `${X(n)},${Y(p + sd(n))}`)
    .concat([...ns].reverse().map((n) => `${X(n)},${Y(p - sd(n))}`))
    .join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full rounded-xl bg-[#0d0916]">
      <polygon points={poly} fill="#a855f7" opacity=".2" />
      <line x1={L} x2={W - 10} y1={Y(p)} y2={Y(p)} stroke="#a855f7" strokeDasharray="4 4" />
      <polyline
        fill="none"
        stroke="#22c55e"
        strokeWidth="2"
        points={cp.map((c) => `${X(c[0])},${Y(c[1])}`).join(" ")}
      />
      <g fill="#8f86a8" fontSize="11">
        <text x="4" y={T + 8}>
          {pct(hi, 0)}
        </text>
        <text x="4" y={H - B}>
          {pct(lo, 0)}
        </text>
        <text x={L} y={H - 8}>
          n = 100
        </text>
        <text x={W - 10} y={H - 8} textAnchor="end">
          n = {N.toLocaleString("ru-RU")} (лог. шкала)
        </text>
      </g>
    </svg>
  );
}
export default function Stats() {
  const [a, setA] = useState(6),
    [b, setB] = useState(8),
    [n, setN] = useState(1_000_000),
    [seed, setSeed] = useState(42),
    [res, setRes] = useState<Res | null>(null),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState("");
  const opts = SKINS.map((k) => (
    <option key={k.id} value={k.id}>
      {k.weapon} | {k.name} ({fmt(k.price)})
    </option>
  ));
  function run() {
    if (SKINS[b].price <= SKINS[a].price)
      return setErr("Цель должна быть дороже вложенного предмета");
    setErr("");
    setBusy(true);
    setTimeout(() => {
      const t = performance.now(),
        r = simulate(SKINS[a].price, SKINS[b].price, n, seed);
      setRes({ ...r, ms: performance.now() - t });
      setBusy(false);
    }, 40);
  }
  const E = res ? res.p * res.b : 0,
    ok = res ? res.ci95[0] <= res.p && res.p <= res.ci95[1] : false;
  const row = (k: string, t: string, e: string) => (
    <tr key={k} className="border-t border-line">
      <td className="p-2">{k}</td>
      <td className="p-2">{t}</td>
      <td className="p-2">{e}</td>
    </tr>
  );
  return (
    <>
      <h2 className="mb-2 text-2xl font-bold">Монте-Карло</h2>
      <p className="mb-4 max-w-2xl text-slate-400">
        Симуляция проверяет модель и ничего не предсказывает: теория сравнивается с частотой, а
        интервал Уилсона показывает, насколько можно доверять результату.
      </p>
      <div className="panel">
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm text-slate-400">
            Вложено
            <select
              className="field text-slate-100"
              value={a}
              onChange={(e) => setA(+e.target.value)}
            >
              {opts}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-400">
            Цель
            <select
              className="field text-slate-100"
              value={b}
              onChange={(e) => setB(+e.target.value)}
            >
              {opts}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-400">
            Испытаний
            <select
              className="field text-slate-100"
              value={n}
              onChange={(e) => setN(+e.target.value)}
            >
              {[100000, 500000, 1000000].map((v) => (
                <option key={v} value={v}>
                  {v.toLocaleString("ru-RU")}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-400">
            Seed
            <input
              type="number"
              className="field w-24 text-slate-100"
              value={seed}
              onChange={(e) => setSeed(+e.target.value || 42)}
            />
          </label>
          <button className="btn" disabled={busy} onClick={run}>
            {busy ? "Считаем…" : "Запустить"}
          </button>
        </div>
        {err && <p className="text-red-500">{err}</p>}
        {res && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-sm">
                <thead>
                  <tr className="text-left text-slate-400">
                    <th className="p-2">Показатель</th>
                    <th className="p-2">Теория</th>
                    <th className="p-2">Симуляция</th>
                  </tr>
                </thead>
                <tbody>
                  {row("Вероятность успеха", pct(res.p, 4), pct(res.ep, 4))}
                  {row("Возврат за попытку E[X]", fmt(E), fmt(res.mean))}
                  {row(
                    "Стандартное отклонение",
                    fmt(res.b * Math.sqrt(res.p * (1 - res.p))),
                    fmt(Math.sqrt(res.variance)),
                  )}
                  {row("RTP", pct(E / res.a, 3), pct(res.mean / res.a, 3))}
                  {row(
                    `Прибыль сайта за ${res.N.toLocaleString("ru-RU")} попыток`,
                    fmt(res.N * (res.a - E)),
                    fmt(res.N * (res.a - res.mean)),
                  )}
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              Интервал Уилсона 95%: [{pct(res.ci95[0], 4)}; {pct(res.ci95[1], 4)}] · 99%: [
              {pct(res.ci99[0], 4)}; {pct(res.ci99[1], 4)}]
            </p>
            <p className={ok ? "text-green-500" : "text-red-500"}>
              {ok
                ? "Теоретическая вероятность внутри 95% интервала"
                : "Теоретическая вероятность вне 95% интервала (бывает в 5% запусков)"}{" "}
              · z = {res.z.toFixed(3)} · {res.ms.toFixed(0)} мс
            </p>
            <Chart cp={res.cp} p={res.p} N={res.N} />
            <p className="mt-2 text-sm text-slate-400">
              Зелёная линия: доля успехов при росте числа испытаний. Фиолетовая воронка: 95% коридор
              теории ±1,96·√(p(1−p)/n).
            </p>
          </>
        )}
      </div>
    </>
  );
}

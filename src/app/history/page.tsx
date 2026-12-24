"use client";
import { useGame } from "@/features/economy/GameProvider";
import { fmt, pct } from "@/lib/format";
export default function History() {
  const { s, rotate, setClientSeed } = useGame(),
    u = s.hist.filter((h) => h.kind === "upgrade");
  const spent = u.reduce((t, h) => t + h.spent, 0),
    got = u.reduce((t, h) => t + h.got, 0);
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">История и честность</h2>
      <div className="panel mb-4 space-y-2">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm text-slate-400">
            Client seed
            <input
              className="field text-slate-100"
              value={s.clientSeed}
              onChange={(e) => setClientSeed(e.target.value)}
            />
          </label>
          <button className="btn" onClick={rotate}>
            Сменить серверный сид
          </button>
        </div>
        <p className="break-all text-sm text-slate-400">
          Хеш серверного сида: <code className="text-neon">{s.seedHash}</code>
        </p>
        <p className="break-all text-sm text-slate-400">
          Nonce: {s.nonce}
          {s.oldSeed && (
            <>
              {" "}
              · прошлый сид раскрыт: <code className="text-neon">{s.oldSeed}</code>
            </>
          )}
        </p>
      </div>
      <p className="mb-2 text-slate-400">
        Апгрейдов: {u.length} · вложено {fmt(spent)} · получено {fmt(got)} · итог {fmt(got - spent)}
      </p>
      <div className="panel overflow-x-auto">
        <table className="w-full whitespace-nowrap text-sm">
          <thead>
            <tr className="text-left text-slate-400">
              {["Время", "Операция", "Итог", "Шанс", "Бросок", "Nonce"].map((h) => (
                <th key={h} className="p-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.hist.map((h, i) => (
              <tr key={i} className="border-t border-line">
                <td className="p-2">{new Date(h.t).toLocaleTimeString("ru-RU")}</td>
                <td className="p-2">{h.kind === "upgrade" ? `${h.from} → ${h.to}` : h.from}</td>
                <td className={`p-2 ${h.won ? "text-green-500" : "text-red-500"}`}>
                  {h.kind === "upgrade" ? (h.won ? "Выигрыш" : "Проигрыш") : h.to}
                </td>
                <td className="p-2">{pct(h.p, h.kind === "upgrade" ? 2 : 1)}</td>
                <td className="p-2">{h.roll.toFixed(5)}</td>
                <td className="p-2">{h.nonce}</td>
              </tr>
            ))}
            {!s.hist.length && (
              <tr>
                <td colSpan={6} className="p-2 text-slate-400">
                  Пока нет операций
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

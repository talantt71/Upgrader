"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGame } from "@/features/economy/GameProvider";
import { CASES, SKINS, RARITY } from "@/lib/skins";
import { fmt, pct } from "@/lib/format";
import { SkinCard } from "@/components/SkinCard";
export default function Cases() {
  const { openCase } = useGame();
  const [busy, setBusy] = useState(false),
    [drop, setDrop] = useState<number | null>(null);
  async function open(i: number) {
    if (busy) return;
    setBusy(true);
    setDrop(null);
    const id = await openCase(i);
    await new Promise((r) => setTimeout(r, 900));
    setDrop(id);
    setBusy(false);
  }
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Кейсы</h2>
      <div className="mb-4 min-h-8">
        {busy && (
          <motion.p
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 0.9 }}
            className="text-slate-400"
          >
            Открываем…
          </motion.p>
        )}
        <AnimatePresence>
          {drop != null && (
            <motion.div
              key={drop}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="panel max-w-[220px]"
            >
              <h3 className="mb-2 text-slate-400">Выпало</h3>
              <SkinCard skin={SKINS[drop]} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {CASES.map((c, i) => (
          <div key={c.name} className="panel">
            <h3 className="text-xl font-bold">{c.name}</h3>
            <b>{fmt(c.price)}</b>{" "}
            <span className="text-slate-400">· возврат {pct(c.ev / c.price, 0)}</span>
            <ul className="my-3 space-y-0.5 text-sm">
              {c.drops.map(([k, w]) => (
                <li
                  key={k}
                  className="flex justify-between"
                  style={{ color: RARITY[SKINS[k].rarity].color }}
                >
                  <span>
                    {SKINS[k].weapon} | {SKINS[k].name}
                  </span>
                  <span>{pct(w / c.W, 1)}</span>
                </li>
              ))}
            </ul>
            <button className="btn" disabled={busy} onClick={() => open(i)}>
              Открыть
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

"use client";
import { useState } from "react";
import { useGame } from "@/features/economy/GameProvider";
import { SKINS } from "@/lib/skins";
import { prob } from "@/lib/math";
import { pct } from "@/lib/format";
import { SkinCard } from "@/components/SkinCard";
import { UpgradeWheel } from "@/features/upgrade/UpgradeWheel";
interface Snap {
  p: number;
  won: boolean;
  roll: number;
  to: string;
}
export default function UpgradePage() {
  const { s, upgrade, notify } = useGame();
  const [uid, setUid] = useState<string | null>(null),
    [tid, setTid] = useState<number | null>(null);
  const [angle, setAngle] = useState(0),
    [busy, setBusy] = useState(false),
    [snap, setSnap] = useState<Snap | null>(null);
  const it = s.inv.find((i) => i.uid === uid),
    A = it ? SKINS[it.skin] : null,
    B = tid != null ? SKINS[tid] : null;
  const ok = !!A && !!B && B.price > A.price,
    p = ok ? prob(A!.price, B!.price) : (snap?.p ?? 0);
  async function go() {
    if (!ok || busy) return;
    setBusy(true);
    setSnap({ p, won: false, roll: 0, to: `${B!.weapon} | ${B!.name}` });
    const r = await upgrade(uid!, tid!);
    if (!r) {
      setBusy(false);
      setSnap(null);
      return;
    }
    setSnap((x) => ({ ...x!, won: r.won, roll: r.roll }));
    setAngle((x) => x + 2160 + ((((r.roll * 360 - x) % 360) + 360) % 360));
  }
  const done = () => {
    if (busy) {
      setBusy(false);
      setUid(null);
      setTid(null);
    }
  };
  const showRes = !busy && snap && snap.roll > 0;
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Апгрейд</h2>
      <div className="grid gap-5 lg:grid-cols-[1fr_320px_1fr]">
        <div>
          <h3 className="mb-2 text-slate-400">Ваш предмет</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2.5">
            {s.inv.map((i) => (
              <SkinCard
                key={i.uid}
                skin={SKINS[i.skin]}
                selected={i.uid === uid}
                onClick={
                  busy
                    ? undefined
                    : () => {
                        setUid(i.uid);
                        setTid(null);
                        setSnap(null);
                      }
                }
              />
            ))}
          </div>
          {!s.inv.length && (
            <p className="text-slate-400">
              Инвентарь пуст. Купите скин в каталоге или заберите бонус.
            </p>
          )}
        </div>
        <div className="panel order-first text-center lg:order-none">
          <UpgradeWheel p={p} angle={angle} onDone={done} />
          <div
            className={`my-3 min-h-11 text-lg font-bold ${showRes ? (snap!.won ? "text-green-500" : "text-red-500") : ""}`}
          >
            {showRes
              ? (snap!.won ? `Выигрыш: ${snap!.to}` : "Не повезло: предмет сгорел") +
                ` (бросок ${snap!.roll.toFixed(5)})`
              : ok
                ? `Множитель ×${(B!.price / A!.price).toFixed(2)}`
                : "Выберите предмет и цель"}
          </div>
          <button className="btn" disabled={!ok || busy} onClick={go}>
            Апгрейд
          </button>
        </div>
        <div>
          <h3 className="mb-2 text-slate-400">Цель</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2.5">
            {SKINS.filter((k) => !A || (k.price > A.price && k.price <= A.price * 95)).map((k) => (
              <SkinCard
                key={k.id}
                skin={k}
                selected={k.id === tid}
                badge={A ? pct(prob(A.price, k.price), 1) : undefined}
                onClick={
                  busy
                    ? undefined
                    : () => {
                        if (!uid) return notify("Сначала выберите свой предмет");
                        setTid(k.id);
                        setSnap(null);
                      }
                }
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

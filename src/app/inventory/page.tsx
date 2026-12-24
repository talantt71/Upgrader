"use client";
import Link from "next/link";
import { useGame } from "@/features/economy/GameProvider";
import { SKINS } from "@/lib/skins";
import { fmt } from "@/lib/format";
import { SkinCard } from "@/components/SkinCard";
export default function Inventory() {
  const { s, sell } = useGame();
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">
        Инвентарь{" "}
        <small className="ml-2 text-sm font-normal text-slate-400">
          {s.inv.length} шт. на {fmt(s.inv.reduce((t, i) => t + SKINS[i.skin].price, 0))}
        </small>
      </h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
        {s.inv.map((i) => (
          <SkinCard key={i.uid} skin={SKINS[i.skin]}>
            <button className="btn-sm mt-2" onClick={() => sell(i.uid)}>
              Продать
            </button>
          </SkinCard>
        ))}
      </div>
      {!s.inv.length && (
        <p className="text-slate-400">
          Пусто. Откройте{" "}
          <Link href="/cases" className="text-neon">
            кейс
          </Link>{" "}
          или купите скин в{" "}
          <Link href="/catalog" className="text-neon">
            каталоге
          </Link>
          .
        </p>
      )}
    </>
  );
}

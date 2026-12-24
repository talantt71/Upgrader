"use client";
import { useGame } from "@/features/economy/GameProvider";
import { SKINS, RARITY } from "@/lib/skins";
import { SkinCard } from "@/components/SkinCard";
export default function Catalog() {
  const { buy } = useGame();
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Каталог</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
        {[...SKINS]
          .sort((a, b) => a.price - b.price)
          .map((k) => (
            <SkinCard key={k.id} skin={k}>
              <small style={{ color: RARITY[k.rarity].color }}>{RARITY[k.rarity].label}</small>
              <button className="btn-sm mt-2" onClick={() => buy(k.id)}>
                Купить
              </button>
            </SkinCard>
          ))}
      </div>
    </>
  );
}

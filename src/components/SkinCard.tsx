"use client";
import { motion } from "framer-motion";
import { ReactNode, useState } from "react";
import { Skin, RARITY } from "@/lib/skins";
import { fmt } from "@/lib/format";
interface P {
  skin: Skin;
  selected?: boolean;
  badge?: string;
  onClick?: () => void;
  children?: ReactNode;
}
export function SkinCard({ skin, selected, badge, onClick, children }: P) {
  const c = RARITY[skin.rarity].color;
  const [bad, setBad] = useState(false); // нет файла картинки: показываем силуэт
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={onClick ? { y: -3 } : undefined}
      onClick={onClick}
      style={{
        background: `linear-gradient(160deg, ${c}3d, #14101f 70%)`,
        border: `1px solid ${c}80`,
        boxShadow: selected ? "0 0 0 2px #a855f7, 0 0 26px #a855f7" : undefined,
      }}
      className={`relative flex flex-col rounded-xl p-2.5 ${onClick ? "cursor-pointer" : ""}`}
    >
      {badge && (
        <span className="absolute right-2 top-2 rounded-md bg-black/50 px-1.5 text-xs text-neon">
          {badge}
        </span>
      )}
      {bad ? (
        <svg
          viewBox="0 0 120 40"
          className="h-11 w-full"
          style={{ fill: c, filter: `drop-shadow(0 0 7px ${c})` }}
        >
          <path d="M4 22h70l8-8h26l6 6-6 6H82l-6 8H60l-4-8H4z" />
        </svg>
      ) : (
        <img
          src={skin.image}
          alt={`${skin.weapon} | ${skin.name}`}
          draggable={false}
          onError={() => setBad(true)}
          className="aspect-[4/3] w-full object-contain"
          style={{ filter: `drop-shadow(0 6px 14px ${c}99)` }}
        />
      )}
      <b className="text-sm">{skin.weapon}</b>
      <small className="text-slate-400">{skin.name}</small>
      <span className="mt-1 font-bold">{fmt(skin.price)}</span>
      {children}
    </motion.div>
  );
}

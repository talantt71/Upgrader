"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGame } from "@/features/economy/GameProvider";
import { fmt } from "@/lib/format";
const NAV = [
  ["/", "Главная"],
  ["/upgrade", "Апгрейд"],
  ["/catalog", "Каталог"],
  ["/inventory", "Инвентарь"],
  ["/cases", "Кейсы"],
  ["/history", "История"],
  ["/stats", "Монте-Карло"],
];
export function Header() {
  const path = usePathname().replace(/\/$/, "") || "/",
    { s, bonus } = useGame();
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-5 py-3">
      <Link
        href="/"
        className="text-lg font-extrabold tracking-wide [text-shadow:0_0_18px_#a855f7]"
      >
        CS2 UPGRADER
      </Link>
      <nav className="flex flex-1 gap-1 overflow-x-auto whitespace-nowrap">
        {NAV.map(([h, l]) => (
          <Link
            key={h}
            href={h}
            className={`rounded-lg px-3 py-1.5 ${path === h ? "bg-[#24173d] text-white ring-1 ring-neon2" : "text-slate-400 hover:text-white"}`}
          >
            {l}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-3 font-bold">
        {fmt(s.bal)}
        <button onClick={bonus} className="btn-sm">
          Бонус
        </button>
      </div>
    </header>
  );
}

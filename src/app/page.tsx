"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { EDGE } from "@/lib/math";
const tiles = [
  [
    "p = A/B · 0,95",
    `Шанс зависит от цены вашего скина A и цели B. Сайт оставляет себе ${EDGE * 100}% с каждой попытки.`,
  ],
  ["HMAC-SHA256", "Хеш серверного сида виден до игры, сам сид раскрывается после ротации."],
  ["До 1 000 000 испытаний", "Монте-Карло проверяет модель: интервалы Уилсона, z-тест, дисперсия."],
];
export default function Home() {
  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl py-10"
      >
        <h1 className="mb-4 text-4xl font-extrabold leading-tight [text-shadow:0_0_40px_#a855f7] sm:text-6xl">
          Меняй скин на дороже. Шанс виден заранее.
        </h1>
        <p className="mb-6 text-lg text-slate-400">
          Виртуальная валюта, свой инвентарь и честный бросок. Реальных денег нет.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/upgrade" className="btn">
            Начать апгрейд
          </Link>
          <Link href="/cases" className="btn-alt">
            Открыть кейс
          </Link>
        </div>
      </motion.section>
      <div className="grid gap-4 sm:grid-cols-3">
        {tiles.map(([t, d]) => (
          <div key={t} className="panel">
            <b className="mb-1 block text-xl">{t}</b>
            <span className="text-slate-400">{d}</span>
          </div>
        ))}
      </div>
    </>
  );
}

"use client";
import { motion } from "framer-motion";
import { pct } from "@/lib/format";
interface P {
  p: number;
  angle: number;
  onDone: () => void;
}
/** Кольцо с зоной выигрыша [0, p·360°) от верхней точки по часовой; стрелка останавливается на roll·360° */
export function UpgradeWheel({ p, angle, onDone }: P) {
  const C = 2 * Math.PI * 100;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[280px]">
      <svg viewBox="0 0 260 260" className="absolute inset-0">
        <circle cx="130" cy="130" r="100" fill="none" stroke="#2a2140" strokeWidth="16" />
        <motion.circle
          cx="130"
          cy="130"
          r="100"
          fill="none"
          stroke="#a855f7"
          strokeWidth="16"
          transform="rotate(-90 130 130)"
          style={{ filter: "drop-shadow(0 0 8px #a855f7)" }}
          initial={false}
          animate={{ strokeDasharray: `${p * C} ${C}` }}
          transition={{ duration: 0.4 }}
        />
        <text x="130" y="136" textAnchor="middle" fill="#fff" fontSize="38" fontWeight="800">
          {pct(p)}
        </text>
        <text x="130" y="160" textAnchor="middle" fill="#8f86a8" fontSize="14">
          шанс успеха
        </text>
      </svg>
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ rotate: angle }}
        transition={{ duration: 5, ease: [0.1, 0.75, 0.1, 1] }}
        onAnimationComplete={onDone}
      >
        <svg viewBox="0 0 260 260">
          <path d="M121 4h18l-9 25z" fill="#fff" />
        </svg>
      </motion.div>
    </div>
  );
}

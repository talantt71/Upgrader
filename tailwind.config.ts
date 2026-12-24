import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#09060f",
        card: "#14101f",
        line: "#2a2140",
        neon: "#a855f7",
        neon2: "#7c3aed",
      },
    },
  },
} satisfies Config;

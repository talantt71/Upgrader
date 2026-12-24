"use client";
import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { SKINS, CASES } from "@/lib/skins";
import { prob } from "@/lib/math";
import { randHex, sha256, roll } from "@/lib/fair";

export interface Item {
  uid: string;
  skin: number;
}
export interface Hist {
  t: number;
  kind: "upgrade" | "case";
  from: string;
  to: string;
  p: number;
  roll: number;
  nonce: number;
  won: boolean;
  spent: number;
  got: number;
}
interface State {
  bal: number;
  inv: Item[];
  hist: Hist[];
  clientSeed: string;
  nonce: number;
  serverSeed: string;
  seedHash: string;
  oldSeed: string | null;
  bonusAt: number;
}
interface Ctx {
  s: State;
  notify: (t: string) => void;
  buy: (id: number) => void;
  sell: (uid: string) => void;
  bonus: () => void;
  upgrade: (uid: string, target: number) => Promise<{ won: boolean; roll: number } | null>;
  openCase: (i: number) => Promise<number | null>;
  rotate: () => Promise<void>;
  setClientSeed: (v: string) => void;
}
const KEY = "cs2up-web1";
const fresh = (): State => ({
  bal: 100000,
  inv: [
    { uid: randHex(4), skin: 3 },
    { uid: randHex(4), skin: 1 },
  ],
  hist: [],
  clientSeed: randHex(6),
  nonce: 0,
  serverSeed: randHex(32),
  seedHash: "",
  oldSeed: null,
  bonusAt: 0,
});
const C = createContext<Ctx>(null as unknown as Ctx);
export const useGame = () => useContext(C);
const name = (id: number) => `${SKINS[id].weapon} | ${SKINS[id].name}`;

export function GameProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State | null>(null),
    [msg, setMsg] = useState(""),
    ref = useRef<State | null>(null);
  const commit = (n: State) => {
    ref.current = n;
    setS(n);
    try {
      localStorage.setItem(KEY, JSON.stringify(n));
    } catch {}
  };
  const notify = (t: string) => {
    setMsg(t);
    setTimeout(() => setMsg(""), 2500);
  };
  useEffect(() => {
    let n: State | null = null;
    try {
      n = JSON.parse(localStorage.getItem(KEY) || "null");
    } catch {}
    n = n || fresh();
    commit(n);
    if (!n.seedHash) sha256(n.serverSeed).then((h) => commit({ ...ref.current!, seedHash: h }));
  }, []);
  if (!s) return null;
  const cur = () => ref.current!;
  const api: Ctx = {
    s,
    notify,
    buy(id) {
      const st = cur(),
        p = SKINS[id].price;
      if (st.bal < p) return notify("Не хватает баланса");
      commit({ ...st, bal: st.bal - p, inv: [...st.inv, { uid: randHex(4), skin: id }] });
      notify("Куплено: " + name(id));
    },
    sell(uid) {
      const st = cur(),
        it = st.inv.find((i) => i.uid === uid);
      if (it)
        commit({
          ...st,
          bal: st.bal + SKINS[it.skin].price,
          inv: st.inv.filter((i) => i.uid !== uid),
        });
    },
    bonus() {
      const st = cur();
      commit({ ...st, bal: st.bal + 50000 });
      notify("Бонус: +◈ 500,00");
    },
    async upgrade(uid, target) {
      const st = cur(),
        it = st.inv.find((i) => i.uid === uid);
      if (!it) return null;
      const a = SKINS[it.skin],
        b = SKINS[target];
      if (b.price <= a.price) return null;
      const p = prob(a.price, b.price),
        r = await roll(st.serverSeed, st.clientSeed, st.nonce),
        won = r < p,
        c = cur();
      commit({
        ...c,
        nonce: c.nonce + 1,
        inv: [
          ...c.inv.filter((i) => i.uid !== uid),
          ...(won ? [{ uid: randHex(4), skin: target }] : []),
        ],
        hist: [
          {
            t: Date.now(),
            kind: "upgrade" as const,
            from: name(a.id),
            to: name(b.id),
            p,
            roll: r,
            nonce: st.nonce,
            won,
            spent: a.price,
            got: won ? b.price : 0,
          },
          ...c.hist,
        ].slice(0, 200),
      });
      return { won, roll: r };
    },
    async openCase(i) {
      const st = cur(),
        cs = CASES[i];
      if (st.bal < cs.price) {
        notify("Не хватает баланса");
        return null;
      }
      const r = await roll(st.serverSeed, st.clientSeed, st.nonce);
      let t = r * cs.W,
        id = cs.drops[cs.drops.length - 1][0];
      for (const [k, w] of cs.drops) {
        if (t < w) {
          id = k;
          break;
        }
        t -= w;
      }
      const c = cur(),
        w = cs.drops.find((d) => d[0] === id)![1] / cs.W;
      commit({
        ...c,
        bal: c.bal - cs.price,
        nonce: c.nonce + 1,
        inv: [...c.inv, { uid: randHex(4), skin: id }],
        hist: [
          {
            t: Date.now(),
            kind: "case" as const,
            from: "Кейс «" + cs.name + "»",
            to: name(id),
            p: w,
            roll: r,
            nonce: st.nonce,
            won: SKINS[id].price >= cs.price,
            spent: cs.price,
            got: SKINS[id].price,
          },
          ...c.hist,
        ].slice(0, 200),
      });
      return id;
    },
    async rotate() {
      const c = cur(),
        ss = randHex(32);
      commit({ ...c, oldSeed: c.serverSeed, serverSeed: ss, seedHash: await sha256(ss), nonce: 0 });
      notify("Прошлый сид раскрыт");
    },
    setClientSeed(v) {
      commit({ ...cur(), clientSeed: v });
    },
  };
  return (
    <C.Provider value={api}>
      {children}
      {msg && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-neon bg-[#24173d] px-4 py-2">
          {msg}
        </div>
      )}
    </C.Provider>
  );
}

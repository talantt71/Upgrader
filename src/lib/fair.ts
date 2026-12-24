// Provably Fair: roll = HMAC-SHA256(serverSeed, `${clientSeed}:${nonce}`) → [0,1)
const enc = new TextEncoder();
const hex = (b: ArrayBufferLike) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export const randHex = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)).buffer);
export const sha256 = async (t: string) =>
  hex(await crypto.subtle.digest("SHA-256", enc.encode(t)));
export async function roll(server: string, client: string, nonce: number) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(server),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return (
    parseInt(
      hex(await crypto.subtle.sign("HMAC", key, enc.encode(`${client}:${nonce}`))).slice(0, 13),
      16,
    ) /
    2 ** 52
  );
}

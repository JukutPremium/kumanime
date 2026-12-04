// Copies public/ and .next/static into the standalone bundle (VPS / Docker only).
// On Vercel there is no standalone output, so this is a no-op.
import { cpSync, existsSync, mkdirSync } from "node:fs";

if (!existsSync(".next/standalone")) {
  console.log("[assemble] no .next/standalone output (e.g. Vercel) - skipping");
  process.exit(0);
}

if (existsSync("public")) cpSync("public", ".next/standalone/public", { recursive: true });
mkdirSync(".next/standalone/.next", { recursive: true });
cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
console.log("[assemble] standalone bundle ready");

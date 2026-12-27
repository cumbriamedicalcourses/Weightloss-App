import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * The id of the build the server is running. Next.js writes it to .next/BUILD_ID
 * on every build, so it changes with each deploy. The journal compares it with
 * the id it started with, to know when a newer version is live.
 */
let buildId: string | null = null;

export async function GET() {
  if (buildId === null) {
    buildId = (await readFile(join(process.cwd(), ".next", "BUILD_ID"), "utf8").catch(() => "")).trim();
  }
  return NextResponse.json({ version: buildId }, { headers: { "Cache-Control": "no-store" } });
}

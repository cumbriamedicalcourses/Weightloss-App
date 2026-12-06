import { admin } from "./admin";

const memory = new Map<string, { day: string; count: number }>();

/**
 * Counts one use against a person's allowance for the day and returns how
 * many are left, or -1 when the allowance is used up. The count is kept in
 * the database, where only the server can reach it, so it survives restarts
 * and is shared by every server process. It falls back to memory when the
 * database is not set up. Days run on UTC, so allowances reset at midnight
 * UK time in winter and 1 am in summer.
 */
export async function spendAllowance(collection: string, uid: string, limit: number): Promise<number> {
  const day = new Date().toISOString().slice(0, 10);
  const a = admin();
  if (a) {
    try {
      const ref = a.db.collection(collection).doc(uid);
      return await a.db.runTransaction(async (tx) => {
        const data = (await tx.get(ref)).data() as { day?: string; count?: number } | undefined;
        const used = data?.day === day ? (data.count ?? 0) : 0;
        if (used >= limit) return -1;
        tx.set(ref, { day, count: used + 1 });
        return limit - used - 1;
      });
    } catch (err) {
      console.error(`${collection} could not be saved:`, (err as Error).message);
    }
  }
  const key = `${collection}:${uid}`;
  const u = memory.get(key);
  const used = u && u.day === day ? u.count : 0;
  if (used >= limit) return -1;
  memory.set(key, { day, count: used + 1 });
  return limit - used - 1;
}

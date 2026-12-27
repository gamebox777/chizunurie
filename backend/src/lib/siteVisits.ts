import { eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { siteVisits } from "../db/schema.js";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

// ログイン中（ゲストを含む）の訪問者の識別子。site_visits は user への FK を持たないので、
// ユーザーを消しても連鎖では消えない。消すときは下の関数を使う。
export function userVisitorId(userId: string): string {
  return `u:${userId}`;
}

// ユーザー1人分のアクセス集計を消す。
export async function deleteUserVisits(userId: string): Promise<void> {
  await db.delete(siteVisits).where(eq(siteVisits.visitor, userVisitorId(userId)));
}

// ゲストのアクセス集計を本ユーザーへ移す。同じ日の行が両方にあれば回数を足す。
export async function mergeUserVisits(
  tx: Tx,
  fromId: string,
  toId: string
): Promise<void> {
  await tx.execute(sql`
    INSERT INTO site_visits (date, visitor, count)
    SELECT date, ${userVisitorId(toId)}, count
    FROM site_visits
    WHERE visitor = ${userVisitorId(fromId)}
    ON CONFLICT (date, visitor)
    DO UPDATE SET count = site_visits.count + excluded.count
  `);
  await tx
    .delete(siteVisits)
    .where(eq(siteVisits.visitor, userVisitorId(fromId)));
}

// もう存在しないユーザーのアクセス集計を消し、消した行数を返す。
// 未ログインの行（"h:<hash>"）には触らない。
export async function deleteOrphanedUserVisits(): Promise<number> {
  const result = await db.delete(siteVisits).where(sql`
    ${siteVisits.visitor} LIKE 'u:%'
    AND NOT EXISTS (
      SELECT 1 FROM "user" u WHERE 'u:' || u.id = ${siteVisits.visitor}
    )
  `);
  return result.count;
}

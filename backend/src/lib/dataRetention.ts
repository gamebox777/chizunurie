import { lt, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { userLogs } from "../db/schema.js";
import { deleteOrphanedUserVisits } from "./siteVisits.js";

// 操作ログ（user_logs）の保持期間。プライバシーポリシーとアカウント削除ページに
// 「最長12か月」と書いてあるので、変えるときは両方のページも直すこと。
const LOG_RETENTION_MONTHS = 12;
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

// 保持期間を過ぎた操作ログを消し、消した件数を返す。
async function deleteExpiredUserLogs(): Promise<number> {
  const result = await db
    .delete(userLogs)
    .where(
      lt(
        userLogs.createdAt,
        sql`now() - (${LOG_RETENTION_MONTHS} * interval '1 month')`
      )
    );
  return result.count;
}

async function runCleanup(
  label: string,
  cleanup: () => Promise<number>
): Promise<void> {
  try {
    console.log(`[data-retention] ${label}を ${await cleanup()} 件削除しました`);
  } catch (err) {
    console.warn(`[data-retention] ${label}の削除に失敗しました`, err);
  }
}

// 起動時に1回、その後は1日1回消す。失敗してもサーバーは止めず、次の回でやり直す。
export function startDataRetention(): void {
  const run = async () => {
    await runCleanup("期限切れの操作ログ", deleteExpiredUserLogs);
    await runCleanup("削除済みユーザーのアクセス集計", deleteOrphanedUserVisits);
  };
  void run();
  setInterval(run, CLEANUP_INTERVAL_MS).unref();
}

import { lt, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { userLogs } from "../db/schema.js";

// 操作ログ（user_logs）の保持期間。プライバシーポリシーとアカウント削除ページに
// 「最長12か月」と書いてあるので、変えるときは両方のページも直すこと。
const LOG_RETENTION_MONTHS = 12;
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

// 保持期間を過ぎた操作ログを消し、消した件数を返す。
export async function deleteExpiredUserLogs(): Promise<number> {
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

// 起動時に1回、その後は1日1回消す。失敗してもサーバーは止めず、次の回でやり直す。
export function startLogRetention(): void {
  const run = async () => {
    try {
      const count = await deleteExpiredUserLogs();
      console.log(`[log-retention] 期限切れの操作ログを ${count} 件削除しました`);
    } catch (err) {
      console.warn("[log-retention] 操作ログの削除に失敗しました", err);
    }
  };
  void run();
  setInterval(run, CLEANUP_INTERVAL_MS).unref();
}

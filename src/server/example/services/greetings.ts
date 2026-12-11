import type { ModuleDbFailure, Result } from '@openv/contracts';
import { sqlTime } from '@openv/shared';
import { createLogger, Db } from '@openv/sdk-server';

const log = createLogger('greetings');

/** Settles once the module's tables exist; every query waits for it. */
export const migrated = Db.migrate().then((result) => {
  if (!result.ok) log.error('migrations failed', { reason: result.reason });
  else if (result.value.length > 0) log.info(`applied ${result.value.join(', ')}`);
  return result.ok;
});

/** Adds one greeting for the account and returns its total, in one transaction. */
export async function countGreeting(
  accountId: number,
  correlationId: string,
): Promise<Result<number, ModuleDbFailure>> {
  await migrated;
  const done = await Db.transaction(
    [
      {
        sql: 'INSERT INTO ov_example_greetings (account_id, greetings, last_at) VALUES (?, 1, ?) ON DUPLICATE KEY UPDATE greetings = greetings + 1, last_at = VALUES(last_at)',
        params: [accountId, sqlTime(Date.now())],
      },
      {
        sql: 'SELECT greetings FROM ov_example_greetings WHERE account_id = ?',
        params: [accountId],
        requireRow: true,
      },
    ],
    correlationId,
  );
  if (!done.ok) return done;
  const rows = done.value[1] as { greetings: number }[];
  return { ok: true, value: Number(rows[0]!.greetings) };
}

export async function topGreeters(): Promise<
  Result<{ account_id: number; greetings: number }[], ModuleDbFailure>
> {
  await migrated;
  return Db.query('SELECT account_id, greetings FROM ov_example_greetings ORDER BY greetings DESC LIMIT 10');
}

import { EXAMPLE_COMMANDS, type LedgerAccountId } from '@openv/contracts';
import { formatMinorUnits, parseMajorUnits } from '@openv/shared';
import { Ledger, Routing } from '@openv/sdk-server';
import { toggleTick } from './hooks.ts';

// Server console: `example pay <from> <to> <amount>`, `example room <server id>`. Shows a module moving money through the ledger as
// `resource:openv-example`, and the kernel refusing a transfer out of the mint account.
RegisterCommand(
  EXAMPLE_COMMANDS.example,
  async (source: number, args: string[]) => {
    if (source !== 0) return;
    const [verb, from, to, amount] = args;
    if (verb === 'tick') return console.log(toggleTick());
    if (verb === 'room' && from) {
      const bucket = Routing.named('example:room', { label: 'example room', autoRelease: true });
      const moved = Routing.movePlayer(Number(from), bucket);
      return console.log(moved.ok ? `player ${from} is in bucket ${bucket}` : `refused: ${moved.reason}`);
    }
    const gross = amount ? parseMajorUnits(amount) : null;
    if (verb !== 'pay' || !from || !to || gross === null)
      return console.log(
        'usage: example pay <from account> <to account> <amount> | example room <server id>',
      );
    const result = await Ledger.transfer({
      from: Number(from) as LedgerAccountId,
      to: Number(to) as LedgerAccountId,
      gross,
      category: 'transfer.p2p',
      memo: 'openv-example',
    });
    if (!result.ok) return console.log(`refused: ${result.reason}`);
    const r = result.value;
    console.log(
      `transaction ${r.transactionId}: ${formatMinorUnits(r.gross)}, tax ${formatMinorUnits(r.tax)}`,
    );
  },
  true,
);

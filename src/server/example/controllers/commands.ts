import { EXAMPLE_COMMANDS, type LedgerAccountId } from '@openv/contracts';
import { formatMinorUnits, parseMajorUnits } from '@openv/shared';
import { Ledger } from '@openv/sdk-server';

// Server console: `example pay <from> <to> <amount>`. Shows a module moving money through the ledger as
// `resource:openv-example`, and the kernel refusing a transfer out of the mint account.
RegisterCommand(
  EXAMPLE_COMMANDS.example,
  async (source: number, args: string[]) => {
    if (source !== 0) return;
    const [verb, from, to, amount] = args;
    const gross = amount ? parseMajorUnits(amount) : null;
    if (verb !== 'pay' || !from || !to || gross === null)
      return console.log('usage: example pay <from account> <to account> <amount>');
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

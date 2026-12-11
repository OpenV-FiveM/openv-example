import { EXAMPLE_COMMANDS, type LedgerAccountId } from '@openv/contracts';
import { formatMinorUnits, parseMajorUnits } from '@openv/shared';
import { Ledger, Routing, Ui } from '@openv/sdk-server';
import { topGreeters } from '../services/greetings.ts';
import { toggleTick } from './hooks.ts';
import { currentGreeting } from './settings.ts';

// Server console: `example pay <from> <to> <amount>`, `example room <server id>`. Shows a module moving money through the ledger as
// `resource:openv-example`, and the kernel refusing a transfer out of the mint account.
RegisterCommand(
  EXAMPLE_COMMANDS.example,
  async (source: number, args: string[]) => {
    if (source !== 0) return;
    const [verb, from, to, amount] = args;
    if (verb === 'tick') return console.log(toggleTick());
    if (verb === 'greeting') return console.log(currentGreeting());
    if (verb === 'work' && from) {
      const work = await Ui.progress(Number(from), {
        label: 'Working',
        duration: 6000,
        controls: { movement: true },
      });
      if (!work.ok) return console.log(`refused: ${work.reason}`);
      return console.log(`player ${from}: ${work.value}`);
    }
    if (verb === 'ask' && from) {
      const answer = await Ui.confirm(Number(from), {
        title: 'Server question',
        description: 'openv-example asks from the server console. Accept?',
      });
      if (!answer.ok) return console.log(`refused: ${answer.reason}`);
      Ui.notify(Number(from), {
        type: answer.value ? 'success' : 'info',
        title: 'Answer recorded',
        message: answer.value ? 'You accepted' : 'You declined',
      });
      return console.log(`player ${from} ${answer.value ? 'accepted' : 'declined'}`);
    }
    if (verb === 'greeters') {
      const top = await topGreeters();
      if (!top.ok) return console.log(`refused: ${top.reason}`);
      if (top.value.length === 0) return console.log('no greetings yet');
      for (const row of top.value) console.log(`account ${row.account_id}: ${row.greetings}`);
      return;
    }
    if (verb === 'room' && from) {
      const bucket = Routing.named('example:room', { label: 'example room', autoRelease: true });
      const moved = Routing.movePlayer(Number(from), bucket);
      return console.log(moved.ok ? `player ${from} is in bucket ${bucket}` : `refused: ${moved.reason}`);
    }
    const gross = amount ? parseMajorUnits(amount) : null;
    if (verb !== 'pay' || !from || !to || gross === null)
      return console.log(
        'usage: example pay <from account> <to account> <amount> | example room <server id> | example ask <server id> | example work <server id> | example tick | example greeters | example greeting',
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

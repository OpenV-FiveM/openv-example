import { EXAMPLE_COMMANDS, EXAMPLE_RPCS, EXAMPLE_STATE_KEY } from '@openv/contracts';
import { Characters, Rpc, State, Zones } from '@openv/sdk-client';
import { describeKeys } from './keys.ts';

// F8: `example [note]`. Everything printed comes from the server except the client's own zone hint.
RegisterCommand(
  EXAMPLE_COMMANDS.example,
  async (_source: number, args: string[]) => {
    if (args[0] === 'keys') return console.log(`example: ${describeKeys()}`);
    if (args[0] === 'me') {
      const me = Characters.local();
      return console.log(
        me
          ? `example: ${me.firstName} ${me.lastName}, state id ${me.stateId}`
          : 'example: no character in play',
      );
    }
    const note = args.join(' ').slice(0, 64) || undefined;
    const result = await Rpc.call(EXAMPLE_RPCS.greet, { note });
    if (!result.ok) return console.log(`example: ${result.error}`);
    const { principal, zones, greetings } = result.data;
    console.log(`example: you are ${principal}, greeting #${greetings}`);
    console.log(
      `  server says zones: ${zones.join(', ') || 'none'} | client hint: ${Zones.inside().join(', ') || 'none'}`,
    );
    setTimeout(
      () => console.log(`  state ${EXAMPLE_STATE_KEY} = ${String(State.player(EXAMPLE_STATE_KEY))}`),
      500,
    );
  },
  false,
);

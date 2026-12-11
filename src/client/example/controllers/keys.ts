import { EXAMPLE_KEYBINDS, EXAMPLE_RPCS, KERNEL_KEYBINDS } from '@openv/contracts';
import { Keybinds, Rpc } from '@openv/sdk-client';

// K (rebindable) greets the server; the global secondary key (G) is only listened to.
Keybinds.add(EXAMPLE_KEYBINDS.greet, async () => {
  const result = await Rpc.call(EXAMPLE_RPCS.greet, { note: 'key' });
  console.log(result.ok ? `example: key greeting #${result.data.greetings}` : `example: ${result.error}`);
});

Keybinds.on(KERNEL_KEYBINDS.secondary, 'down', () => console.log('example: secondary action pressed'));

export const describeKeys = (): string =>
  [KERNEL_KEYBINDS.primary, KERNEL_KEYBINDS.secondary, KERNEL_KEYBINDS.cancel, EXAMPLE_KEYBINDS.greet]
    .map((def) => `${def.id} = ${Keybinds.keyOf(def) ?? '?'}`)
    .join(', ');

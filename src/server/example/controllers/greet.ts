import { EXAMPLE_RPCS, EXAMPLE_STATE_KEY } from '@openv/contracts';
import { createLogger, Rpc, State, Telemetry, Zones } from '@openv/sdk-server';
import { countGreeting } from '../services/greetings.ts';

const log = createLogger('greet');

const registered = Rpc.register(EXAMPLE_RPCS.greet, async ({ note }, ctx) => {
  const counted = await countGreeting(ctx.accountId, ctx.correlationId);
  if (!counted.ok) throw new Error(`could not count the greeting: ${counted.reason}`);
  const count = counted.value;
  const zones = Zones.ofPlayer(ctx.source);
  const written = State.player(ctx.source, EXAMPLE_STATE_KEY, count);
  if (!written.ok) log.warn('could not write state', { reason: written.reason });
  Telemetry.record('example:greeted', {
    correlationId: ctx.correlationId,
    sessionId: ctx.sessionId,
    data: { zones: zones.length, note: note ?? null },
  });
  return { principal: ctx.principal, zones, greetings: count, serverTime: Date.now() };
});
if (!registered.ok) log.error('could not register example:greet', { reason: registered.reason });

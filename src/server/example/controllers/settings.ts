import { EXAMPLE_CONFIG } from '@openv/contracts';
import { Config, createLogger } from '@openv/sdk-server';

const log = createLogger('settings');
let greeting = EXAMPLE_CONFIG.settings.defaults?.default?.greeting ?? '';

// Registered by name: the schema, defaults and permission live in @openv/contracts.
async function register(): Promise<void> {
  const registered = await Config.register(EXAMPLE_CONFIG.settings, (values) => {
    greeting = values.get('default')?.greeting ?? greeting;
    log.info('settings applied', { greeting });
  });
  if (!registered.ok) log.error('could not register example.settings', { reason: registered.reason });
}
void register();

export const currentGreeting = (): string => greeting;

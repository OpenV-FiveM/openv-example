import { Hooks, Scheduler, createLogger } from '@openv/sdk-server';

const log = createLogger('example');

// Joins a kernel hook: every bucket change is reported here.
Hooks.on('routing:playerMoved', (source, from, to) => {
  log.info('player changed bucket', { source, from, to });
});

// A cron job on the shared UTC cron, paused until `example tick` resumes it.
let paused = true;
let ticks = 0;
const minute = Scheduler.cron('example:minute', '* * * * *', () => {
  ticks += 1;
  log.info('cron tick', { ticks, at: new Date().toISOString() });
});
if (minute.ok) minute.value.pause();

export const toggleTick = (): string => {
  if (!minute.ok) return 'cron job failed to start';
  paused = !paused;
  if (paused) minute.value.pause();
  else minute.value.resume();
  return paused ? 'cron tick paused' : 'cron tick running: one line per minute, on the minute (UTC)';
};

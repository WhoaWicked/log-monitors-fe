export const DEMO_SERVICES = ['auth-service', 'payment-service', 'order-service'];
export const DEMO_LEVELS = ['info', 'warn', 'error', 'debug'];
export const MAX_TEST_LOGS = 10;
export const RANDOM_MIX_SIZE = 20;
const RANDOM_MIX_WINDOW_MS = 30 * 60 * 1000;

const MESSAGES = {
  info: 'Request completed',
  warn: 'Response time above threshold',
  error: 'Request failed with an upstream error',
  debug: 'Cache lookup finished',
};

// The [demo] prefix makes these rows easy to find and clean up later
function demoLog(service, level, time, index) {
  return {
    service,
    level,
    message: `[demo] ${MESSAGES[level]} (#${index + 1})`,
    timestamp: new Date(time).toISOString(),
  };
}

// `count` copies of one service and level, all stamped with the current time
export function buildTestLogs({ service, level, count, now = Date.now() }) {
  const size = Math.min(MAX_TEST_LOGS, Math.max(1, Math.trunc(count) || 1));
  return Array.from({ length: size }, (_, index) => demoLog(service, level, now, index));
}

// Random services and levels, spread over the last 30 minutes
export function buildRandomMix({ now = Date.now(), random = Math.random } = {}) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  return Array.from({ length: RANDOM_MIX_SIZE }, (_, index) =>
    demoLog(pick(DEMO_SERVICES), pick(DEMO_LEVELS), now - random() * RANDOM_MIX_WINDOW_MS, index),
  );
}

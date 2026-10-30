/** Framework-neutral Vercel WAF policy builder. Apps own thresholds and routes.
 * Returns drafts only: callers must inspect existing rules and publish explicitly.
 * No service credentials or app-specific network blocks belong in this module.
 */
export function readRateLimitRule({ name, paths, requests, window = 60, keys = ['ip'], action = 'log' }) {
  if (!name || !Array.isArray(paths) || !paths.length || paths.some(path => typeof path !== 'string' || !path.startsWith('/') || path === '/')) throw new Error('Explicit non-root route prefixes required');
  if (!Number.isInteger(requests) || requests < 1 || requests > 10_000_000 || !Number.isInteger(window) || window < 10 || window > 3600) throw new Error('Invalid rate budget');
  if (!['log', 'challenge', 'rate_limit', 'deny'].includes(action) || !keys.length || keys.some(key => !['ip', 'ja4'].includes(key))) throw new Error('Invalid mitigation policy');
  return {
    name, active: true,
    conditionGroup: paths.map(value => ({ conditions: [
      { type: 'path', op: 'pre', value }, { type: 'method', op: 'eq', value: 'GET' },
    ] })),
    action: { mitigate: { action: 'rate_limit', rateLimit: {
      algo: 'fixed_window', limit: requests, window, keys, action,
    } } },
  };
}

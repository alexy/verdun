/** Framework-neutral Vercel WAF policy builder. Apps own thresholds and routes.
 * Returns drafts only: callers must inspect existing rules and publish explicitly.
 * No service credentials or app-specific network blocks belong in this module.
 */
export function readRateLimitRule({ name, paths, requests, window = 60, keys = ['ip'], action = 'log', methods = ['GET'], duration }) {
  if (!name || !Array.isArray(paths) || !paths.length || paths.some(path => typeof path !== 'string' || !path.startsWith('/') || path === '/')) throw new Error('Explicit non-root route prefixes required');
  if (!Array.isArray(methods) || !methods.length || methods.some(method => !['GET', 'HEAD'].includes(method))) throw new Error('Only public read methods are supported');
  return rateRule(name, paths.map(value => ({ conditions: [
    { type: 'path', op: 'pre', value },
    { type: 'method', op: methods.length === 1 ? 'eq' : 'inc', value: methods.length === 1 ? methods[0] : methods },
  ] })), { requests, window, keys, action, duration });
}

function persistentAction(action, duration) {
  if (duration === undefined) return {};
  if (!['deny', 'challenge'].includes(action) || ![60, 300, 900, 1800, 3600].includes(duration)) throw new Error('Persistence requires deny/challenge and a supported duration in seconds');
  return { actionDuration: ({ 60: '1m', 300: '5m', 900: '15m', 1800: '30m', 3600: '1h' })[duration] };
}

function rateRule(name, conditionGroup, { requests, window, keys, action, duration }) {
  if (!Number.isInteger(requests) || requests < 1 || requests > 10_000_000 || !Number.isInteger(window) || window < 10 || window > 3600) throw new Error('Invalid rate budget');
  if (!['log', 'challenge', 'rate_limit', 'deny'].includes(action) || !Array.isArray(keys) || !keys.length || keys.some(key => !['ip', 'ja4'].includes(key))) throw new Error('Invalid mitigation policy');
  return {
    name, active: true, conditionGroup,
    action: { mitigate: { action: 'rate_limit', ...persistentAction(action, duration), rateLimit: {
      algo: 'fixed_window', limit: requests, window, keys, action,
    } } },
  };
}

function crawlerConditions(userAgents) {
  if (!Array.isArray(userAgents) || !userAgents.length || userAgents.some(agent => typeof agent !== 'string' || !/^[a-z0-9][a-z0-9.-]{3,63}$/i.test(agent) || /^(bot|bots|crawler|spider|mozilla|chrome|curl)$/i.test(agent))) throw new Error('Explicit crawler product tokens required');
  // A deny list, never an identity check or a user-agent-based security bypass.
  const tokens = [...new Set(userAgents)].map(agent => agent.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return [{ conditions: [{ type: 'user_agent', op: 're', value: `(^|[^a-z0-9_-])(${tokens.join('|')})([^a-z0-9_-]|$)` }] }];
}

/** Place the repeat rule before the deny rule so retries can trigger persistence. */
export function crawlerDefenseRules({ userAgents, requests = 10, window = 60, duration = 3600 }) {
  const conditionGroup = crawlerConditions(userAgents);
  return [
    rateRule('Block repeated bulk crawler requests', conditionGroup, { requests, window, keys: ['ip'], action: 'deny', duration }),
    { name: 'Block bulk AI and SEO crawlers', active: true, conditionGroup,
      action: { mitigate: { action: 'deny' } } },
  ];
}

/** Reject present, malformed public query parameters before invoking the app. */
export function invalidQueryRule({ name, paths, parameters }) {
  const reads = readRateLimitRule({ name, paths, requests: 1, methods: ['GET', 'HEAD'] }).conditionGroup;
  if (!Array.isArray(parameters) || !parameters.length || parameters.some(({ key, pattern }) => !/^[a-z][a-z0-9_]*$/i.test(key) || typeof pattern !== 'string' || !pattern.startsWith('^') || !pattern.endsWith('$'))) throw new Error('Explicit query keys and anchored validation patterns required');
  return { name, active: true, conditionGroup: reads.flatMap(group => parameters.map(({ key, pattern }) => ({ conditions: [
    ...group.conditions, { type: 'query', key, op: 'ex' }, { type: 'query', key, op: 're', value: pattern, neg: true },
  ] }))), action: { mitigate: { action: 'deny' } } };
}

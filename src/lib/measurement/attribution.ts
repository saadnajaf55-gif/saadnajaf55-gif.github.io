export const campaignKey = 'sk-visual-studio:campaign';
export const campaignLifetime = 30 * 86400000;
export const valueTrack = [
  'campaignid',
  'adgroupid',
  'keyword',
  'matchtype',
  'device',
  'network',
  'creative',
];
const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content'];
const clicks = ['gclid', 'gbraid', 'wbraid'];
export type Touch = {
  landing: string;
  referrer: string;
  time: number;
  params: Record<string, string>;
};
export type Campaign = { first: Touch; last?: Touch };

export function cleanPath(path: string) {
  return /^\/(?:[a-z][a-z0-9-]{0,79}\/){0,5}$/.test(path) && path.length <= 200 ? path : '';
}

function accepted(key: string, value: string) {
  if (!value || value.length > 128) return false;
  if (clicks.includes(key))
    return /^[A-Za-z0-9][A-Za-z0-9_-]{5,127}$/.test(value) && !/^\d[\d_-]{6,}$/.test(value);
  if (['campaignid', 'adgroupid', 'creative'].includes(key)) return /^\d{1,20}$/.test(value);
  if (key === 'matchtype') return /^[bep]$/.test(value);
  if (key === 'device') return /^[mct]$/.test(value);
  if (key === 'network') return /^[a-z]{1,3}$/.test(value);
  return /^[a-zA-Z0-9][a-zA-Z0-9 _-]{0,79}$/.test(value) && !/\d(?:[ -]?\d){6}/.test(value);
}

export function parseCampaign(search: string, enabled = valueTrack) {
  const result: Record<string, string> = {};
  if (search.length > 4096) return result;
  const query = new URLSearchParams(search);
  for (const key of [...clicks, ...utm, ...valueTrack.filter((k) => enabled.includes(k))]) {
    const values = query.getAll(key);
    if (values.length === 1 && accepted(key, values[0])) result[key] = values[0];
  }
  return result;
}

function referringDomain(referrer: string, origin: string) {
  try {
    const url = new URL(referrer);
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.origin === origin ||
      url.username ||
      url.password ||
      url.hostname.length > 120 ||
      !/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,24}$/.test(url.hostname)
    )
      return '';
    return url.hostname;
  } catch {
    return '';
  }
}

function valid(touch: Touch | undefined, now: number, enabled: string[]) {
  if (
    !touch ||
    !Number.isSafeInteger(touch.time) ||
    touch.time > now ||
    touch.time <= now - campaignLifetime ||
    typeof touch.landing !== 'string' ||
    !cleanPath(touch.landing) ||
    typeof touch.referrer !== 'string' ||
    (touch.referrer && referringDomain('https://' + touch.referrer, '') !== touch.referrer) ||
    !touch.params ||
    typeof touch.params !== 'object' ||
    Array.isArray(touch.params) ||
    Object.values(touch.params).some((v) => typeof v !== 'string')
  )
    return;
  return {
    time: touch.time,
    landing: touch.landing,
    referrer: touch.referrer,
    params: parseCampaign(new URLSearchParams(touch.params).toString(), enabled),
  };
}

// The page address keeps only the click ID, so a reload would otherwise replace the full campaign.
function sameClick(touch: Touch, last: Touch | undefined) {
  return clicks.some((key) => touch.params[key] && touch.params[key] === last?.params[key]);
}

export function capture(
  storage: Storage | undefined,
  url: URL,
  referrer: string,
  enabled = valueTrack,
  now = Date.now(),
): Campaign | undefined {
  const landing = cleanPath(url.pathname);
  if (!landing) return;
  let previous: Campaign | undefined;
  try {
    previous = JSON.parse(storage?.getItem(campaignKey) ?? 'null');
  } catch {
    /* In-memory capture. */
  }
  const last = valid(previous?.last, now, enabled);
  const touch = {
    landing,
    referrer: referringDomain(referrer, url.origin),
    time: now,
    params: parseCampaign(url.search, enabled),
  };
  const first = valid(previous?.first, now, enabled) ?? last ?? touch;
  const nonDirect = Object.keys(touch.params).length || touch.referrer;
  const campaign = { first, last: nonDirect && !sameClick(touch, last) ? touch : last };
  try {
    storage?.setItem(campaignKey, JSON.stringify(campaign));
  } catch {
    /* Current page only. */
  }
  return campaign;
}

export function currentCampaign(campaign: Campaign | undefined, now = Date.now()) {
  const first = valid(campaign?.first, now, valueTrack);
  const last = valid(campaign?.last, now, valueTrack);
  if (first || last) return { first: first ?? last!, last };
}

export function forgetCampaign(storage: Storage) {
  try {
    storage.removeItem(campaignKey);
  } catch {
    /* Never read without advertising permission. */
  }
}

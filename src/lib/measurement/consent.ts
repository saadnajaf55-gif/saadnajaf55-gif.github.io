export const policyVersion = 1;
export const consentKey = 'sk-visual-studio:consent';
export const lifetime = 180 * 86400000;
export type Choice = { analytics: boolean; advertising: boolean };
export const denied: Choice = { analytics: false, advertising: false };

export function googleConsent(choice: Choice) {
  return {
    analytics_storage: choice.analytics ? 'granted' : 'denied',
    ad_storage: choice.advertising ? 'granted' : 'denied',
    ad_user_data: choice.advertising ? 'granted' : 'denied',
    ad_personalization: 'denied',
  };
}

export function readChoice(storage: Storage, now = Date.now()): Choice | undefined {
  try {
    const value = JSON.parse(storage.getItem(consentKey) ?? 'null');
    if (
      value?.version === policyVersion &&
      Number.isSafeInteger(value.time) &&
      value.time <= now &&
      value.time > now - lifetime &&
      typeof value.analytics === 'boolean' &&
      typeof value.advertising === 'boolean'
    ) {
      return { analytics: value.analytics, advertising: value.advertising };
    }
  } catch {
    /* Optional storage may be unavailable. */
  }
}

export function saveChoice(storage: Storage, choice: Choice, time = Date.now()) {
  try {
    storage.setItem(consentKey, JSON.stringify({ ...choice, time, version: policyVersion }));
    return true;
  } catch {
    try {
      storage.removeItem(consentKey);
    } catch {
      /* Current page only. */
    }
    return false;
  }
}

export function containerId(
  enabled: string | undefined,
  id: string | undefined,
  production: boolean,
) {
  return production && enabled === 'enabled' && id && /^GTM-[A-Z0-9]{4,16}$/.test(id) ? id : '';
}

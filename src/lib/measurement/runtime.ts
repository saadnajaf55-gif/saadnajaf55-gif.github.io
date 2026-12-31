import { bookingHref } from '../../data/booking.js';
import { capture, currentCampaign, forgetCampaign, cleanPath, type Campaign } from './attribution';
import {
  denied,
  googleConsent,
  readChoice,
  saveChoice,
  consentKey,
  lifetime,
  type Choice,
} from './consent';
import { eventData, once, type Context, type EventName } from './events';

declare global {
  interface Window {
    dataLayer?: unknown[];
    skMeasurementConsent?: ReturnType<typeof googleConsent>;
    skMeasurementEpoch?: { analytics: number; advertising: number };
  }
}
let choice = denied;
const epoch = { analytics: 0, advertising: 0 };
const initializedPanels = new WeakSet<HTMLDialogElement>();
let campaign: Campaign | undefined;
let page: Context = {};
let path = '';
let container = '';
let crm = false;
let selected: Context = {};
let packageTime = 0;
let loaded = false;
let expiry = 0;
let expire: () => void;
function current() {
  if (expiry && Date.now() >= expiry) expire();
  return choice;
}
const packageKey = 'sk-visual-studio:package';
const receiptKey = 'sk-visual-studio:receipts';
let analyticsStarted = false;
let advertisingStarted = false;

function storage(name: 'localStorage' | 'sessionStorage') {
  try {
    return window[name];
  } catch {
    return undefined;
  }
}

export function track(event: EventName, context: Context = {}) {
  if (!container || !loaded) return;
  const state = current();
  if (
    !state.analytics &&
    !(state.advertising && (event === 'generate_lead' || event === 'meeting_request_submitted'))
  )
    return;
  try {
    if (Date.now() - packageTime >= 86400000) selected = {};
    const values = eventData(event, path, { ...page, ...selected, ...context });
    if (!values || (values.event_id && !once(values.event_id, storage('sessionStorage')))) return;
    window.dataLayer?.push({
      ...values,
      analytics_epoch: epoch.analytics,
      advertising_epoch: epoch.advertising,
    });
  } catch {
    /* Tracking must never interrupt a visitor action. */
  }
}

function packageContext(hash: string): Context {
  const match =
    /^#(web-development|digital-marketing|all-in-one)(?:-(starter|essential|premium|elite))?$/.exec(
      hash,
    );
  return match
    ? { category: match[1], plan: match[2] && match[2][0].toUpperCase() + match[2].slice(1) }
    : {};
}

function rememberPackage(context: Context) {
  if (!current().advertising || !context.category) return;
  selected = context;
  packageTime = Date.now();
  try {
    storage('sessionStorage')?.setItem(packageKey, JSON.stringify({ context, time: packageTime }));
  } catch {}
}

function restorePackage() {
  try {
    const saved = JSON.parse(storage('sessionStorage')?.getItem(packageKey) ?? 'null');
    if (saved?.time > Date.now() - 86400000 && saved.time <= Date.now()) {
      packageTime = saved.time;
      selected = packageContext(
        '#' +
          saved.context.category +
          (saved.context.plan ? '-' + saved.context.plan.toLowerCase() : ''),
      );
    }
  } catch {}
}

function enquiryContext(form: 'contact' | 'meeting', service: string, packageId: string) {
  current();
  if (Date.now() - packageTime >= 86400000) selected = {};
  campaign = currentCampaign(campaign);
  // The package shown on the form is more specific than an earlier package click.
  const context = { ...page, ...selected, ...packageContext('#' + packageId), form, service };
  const fields = eventData('contact_form_start', path, context);
  return JSON.stringify({
    type: form,
    consent: choice.advertising ? 'granted' : 'denied',
    ...(choice.advertising &&
      fields && {
        path,
        market: fields.market,
        location: fields.location,
        category: fields.package_category,
        plan: fields.package_name,
        campaign,
      }),
  });
}

export function refreshAttribution(
  data: URLSearchParams,
  form: 'contact' | 'meeting',
  packageId = '',
) {
  if (!crm) return;
  const value = enquiryContext(form, data.get('service') ?? '', packageId);
  data.set(
    'tracking',
    value.length <= 4096 ? value : JSON.stringify({ type: form, consent: 'denied' }),
  );
}

function onClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const target = event.target.closest<HTMLAnchorElement>('a');
  if (!target) return;
  const position = target.closest('footer')
    ? 'footer'
    : target.closest('form')
      ? 'contact'
      : path === '/'
        ? 'hero'
        : path.startsWith('/services/')
          ? 'service'
          : path.startsWith('/packages/')
            ? 'packages'
            : 'blog';
  const card = target.closest('[data-package-card]');
  const hash = card ? '#' + card.querySelector('h3')?.id : target.hash;
  const context = packageContext(hash);
  if (
    (target.href === bookingHref || target.href.startsWith(bookingHref + '?text=')) &&
    (!target.hasAttribute('data-booking-trigger') || !event.defaultPrevented)
  ) {
    if (event.isTrusted) track('whatsapp_click', { ...context, position });
  } else if (target.hash.endsWith('-comparison') && target.pathname === '/packages/') {
    track('package_compare', {
      ...packageContext(target.hash.replace(/-comparison$/, '')),
      position,
    });
  } else if (
    (target.pathname === '/packages/' || target.hasAttribute('data-package-cta')) &&
    context.category
  ) {
    rememberPackage(context);
    track('package_select', { ...context, position });
  }
}

function cleanup(next: Choice) {
  const local = storage('localStorage');
  if (!next.advertising) {
    campaign = undefined;
    selected = {};
    if (local) forgetCampaign(local);
    try {
      storage('sessionStorage')?.removeItem(packageKey);
    } catch {}
  }
  if (!next.analytics && !next.advertising) {
    try {
      storage('sessionStorage')?.removeItem(receiptKey);
    } catch {}
  }
  let cookies = '';
  try {
    cookies = document.cookie;
  } catch {
    return;
  }
  for (const name of cookies.split(';').map((item) => item.split('=')[0].trim())) {
    if (
      (!next.analytics && /^_ga(?:_[A-Z0-9]+)?$/.test(name)) ||
      (!next.advertising && /^_gcl_[a-z0-9_]+$/.test(name))
    ) {
      const expired = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      try {
        document.cookie = expired;
        document.cookie = expired + '; Domain=' + location.hostname;
      } catch {}
    }
  }
}

function loadContainer() {
  if (!container || loaded) return;
  const layer = (window.dataLayer ??= []);
  function defaults(..._args: unknown[]) {
    layer.push(arguments);
  }
  defaults('consent', 'default', googleConsent(denied));
  layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://www.googletagmanager.com/gtm.js?id=' + container;
  document.head.append(script);
  loaded = true;
}

function safeAddress(landing?: URL) {
  const url = new URL(path, location.origin);
  if (choice.advertising) {
    const params = campaign?.last?.params;
    for (const key of ['gclid', 'gbraid', 'wbraid']) {
      if (params?.[key] && landing?.searchParams.get(key) === params[key])
        url.searchParams.set(key, params[key]);
    }
  }
  const hash = location.hash;
  if (hash && /^[#][a-z0-9-]{1,80}$/.test(hash) && document.getElementById(hash.slice(1)))
    url.hash = hash;
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}

export function setupMeasurement(dialog: HTMLDialogElement) {
  if (initializedPanels.has(dialog)) return;
  initializedPanels.add(dialog);
  const config = document.querySelector<HTMLElement>('[data-measurement]')!;
  const settings = document.querySelector<HTMLButtonElement>('[data-cookie-settings]')!;
  const analytics = dialog.querySelector<HTMLInputElement>('[name=analytics]')!;
  const advertising = dialog.querySelector<HTMLInputElement>('[name=advertising]')!;
  const preferences = dialog.querySelector<HTMLElement>('[data-preferences]')!;
  const manage = dialog.querySelector<HTMLButtonElement>('[data-manage]')!;
  const local = storage('localStorage');
  const privacy =
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl ||
    navigator.doNotTrack === '1';
  const canonical = new URL(document.querySelector<HTMLLinkElement>('link[rel=canonical]')!.href);
  let advertisingWithdrawn = false;
  path = canonical.pathname === location.pathname ? cleanPath(canonical.pathname) : '';
  const active = !!path && canonical.origin === location.origin && !privacy;
  // Do not let a vendor read a personalised referrer or a query string.
  const canMeasure = active && !/[?#@]/.test(document.referrer);
  const validContainer = /^GTM-[A-Z0-9]{4,16}$/.test(config.dataset.measurement ?? '');
  container = canMeasure && validContainer ? config.dataset.measurement! : '';
  crm = config.dataset.crm === '2';
  const configured = validContainer || crm;
  const enabled = !!container || (active && crm);
  // Some pages, such as numbered blog pages, sit outside the measured path format. They collect
  // nothing, but the visitor's permission and permitted campaign still apply elsewhere.
  const unmeasured = !path && !privacy && canonical.origin === location.origin;
  const metadata = document.querySelector<HTMLElement>('[data-market], [data-service]');
  page = {
    service: metadata?.dataset.service,
    market: metadata?.dataset.market,
    location: metadata?.dataset.location,
  };
  const stored = enabled && local ? readChoice(local) : undefined;
  let timer: number | undefined;
  function renewal() {
    window.clearTimeout(timer);
    expiry = Date.now() + lifetime;
    if (local) {
      try {
        const record = JSON.parse(local.getItem(consentKey) ?? 'null');
        if (record?.time && readChoice(local)) expiry = record.time + lifetime;
      } catch {}
    }
    timer = window.setTimeout(
      () => {
        if (Date.now() >= expiry) expire();
        else renewal();
      },
      Math.min(2147483647, expiry - Date.now()),
    );
  }
  expire = () => {
    expiry = 0;
    window.clearTimeout(timer);
    apply(denied, false);
    if (!document.querySelector('dialog[open]')) show(false);
  };
  let initialized = false;
  function apply(next: Choice, save: boolean) {
    if (save && local) saveChoice(local, next);
    if (save || next.analytics || next.advertising) renewal();
    if (
      initialized &&
      next.analytics === choice.analytics &&
      next.advertising === choice.advertising
    )
      return;
    const old = choice;
    choice = next;
    initialized = true;
    try {
      const states = googleConsent(next);
      // GTM reads the latest permission, even if it starts processing an older queued event.
      if (container) {
        // Invalidate queued events from an earlier grant even after a later re-grant.
        if (old.analytics !== next.analytics) epoch.analytics++;
        if (old.advertising !== next.advertising) epoch.advertising++;
        window.skMeasurementConsent = states;
        window.skMeasurementEpoch = { ...epoch };
      }
      cleanup(next);
      if (old.advertising && !next.advertising) advertisingWithdrawn = true;
      let landing: URL | undefined;
      if (next.advertising && !old.advertising) {
        landing = new URL(location.href);
        // Analytics-only consent strips the query. Recover the original landing only
        // after an explicit advertising grant, never after a withdrawal.
        if (
          !advertisingWithdrawn &&
          old.analytics &&
          !landing.search &&
          performance.getEntriesByType
        ) {
          const entry = performance.getEntriesByType('navigation')[0];
          if (entry) {
            const original = new URL(entry.name);
            if (original.origin === location.origin && original.pathname === path)
              landing = original;
          }
        }
        campaign = capture(local, landing, document.referrer, config.dataset.values?.split(','));
        restorePackage();
        rememberPackage(packageContext(location.hash));
      }
      if (next.analytics || next.advertising) {
        if (!loaded || next.advertising !== old.advertising) safeAddress(landing);
        loadContainer();
      } else if (loaded) safeAddress();
      if (!loaded) return;
      window.dataLayer?.push({
        event: 'sk_consent',
        ...states,
        analytics_epoch: epoch.analytics,
        advertising_epoch: epoch.advertising,
      });
      const analytics_start = next.analytics && !analyticsStarted;
      const advertising_start = next.advertising && !advertisingStarted;
      if (!analytics_start && !advertising_start) return;
      analyticsStarted ||= analytics_start;
      advertisingStarted ||= advertising_start;
      window.dataLayer?.push({
        event: 'sk_ready',
        page_path: path,
        analytics_start,
        advertising_start,
      });
      if (analytics_start) {
        if (page.service) track('view_service');
        if (path === '/packages/') track('view_pricing', packageContext(location.hash));
      }
    } catch {
      container = '';
    }
  }
  function show(edit: boolean) {
    analytics.checked = choice.analytics;
    advertising.checked = choice.advertising;
    preferences.hidden = !edit;
    manage.hidden = edit;
    if (!dialog.open) dialog.showModal();
    if (edit) analytics.focus();
  }
  settings.hidden = false;
  settings.onclick = () => show(true);
  manage.onclick = () => show(true);
  dialog.querySelector<HTMLElement>('[data-disabled]')!.hidden = enabled;
  dialog.querySelector<HTMLElement>('[data-actions]')!.hidden = !enabled;
  if (!enabled) {
    preferences.remove();
    manage.remove();
    settings.onclick = () => dialog.showModal();
    cleanup((unmeasured && configured && local && readChoice(local)) || denied);
    return;
  }
  dialog.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-choice]');
    if (!button) return;
    const value = button.dataset.choice;
    apply(
      {
        analytics: value === 'all' || (value === 'save' && analytics.checked),
        advertising: value === 'all' || (value === 'save' && advertising.checked),
      },
      true,
    );
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!initialized) apply(denied, false);
  });
  document.addEventListener('click', onClick);
  window.addEventListener('focus', () => current());
  window.addEventListener('storage', (event) => {
    if (event.key === consentKey || event.key === null) {
      const saved = local && readChoice(local);
      apply(saved || denied, false);
    }
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      const restored = local && readChoice(local);
      apply(restored || denied, false);
      if (!restored && !document.querySelector('dialog[open]')) show(false);
    }
  });
  if (stored) apply(stored, false);
  else {
    cleanup(denied);
    show(false);
  }
}

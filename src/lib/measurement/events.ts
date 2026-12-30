import { services } from '../../data/services.js';
import { cleanPath } from './attribution';

export const eventNames = [
  'generate_lead',
  'meeting_request_submitted',
  'whatsapp_click',
  'meeting_form_open',
  'contact_form_start',
  'package_select',
  'package_compare',
  'view_pricing',
  'view_service',
  'copy_whatsapp_message',
  'enquiry_submission_error',
  'enquiry_validation_error',
] as const;
export type EventName = (typeof eventNames)[number];
export type Context = {
  service?: string;
  market?: string;
  location?: string;
  category?: string;
  plan?: string;
  form?: 'contact' | 'meeting';
  position?: 'footer' | 'hero' | 'service' | 'packages' | 'blog' | 'contact' | 'other';
  id?: string;
};
const markets = ['usa', 'uk', 'australia', 'canada', 'pakistan'];
const categories = ['digital-marketing', 'web-development', 'all-in-one'];
const plans = ['Starter', 'Essential', 'Premium', 'Elite'];
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export function eventData(event: EventName, path: string, context: Context = {}) {
  if (!eventNames.includes(event) || !cleanPath(path)) return;
  const service = services.find(
    (item) => item.id === context.service || item.name === context.service,
  );
  const conversion = event === 'generate_lead' || event === 'meeting_request_submitted';
  if (conversion && !uuid.test(context.id ?? '')) return;
  if (event === 'generate_lead' && context.form !== 'contact') return;
  if (event === 'meeting_request_submitted' && context.form !== 'meeting') return;
  const page = path.split('/')[1];
  const page_type =
    service && page === 'services' && path.startsWith('/services/' + service.id + '/')
      ? 'service'
      : [
            'services',
            'packages',
            'contact',
            'blog',
            'privacy-policy',
            'cookie-policy',
            'terms-and-conditions',
          ].includes(page)
        ? page
        : page
          ? 'other'
          : 'home';
  return {
    event,
    page_type,
    page_path: path,
    service_id: service?.id ?? null,
    service_name: service?.name ?? null,
    market: markets.includes(context.market ?? '') ? context.market : null,
    location:
      context.location &&
      /^[a-z][a-z-]{0,48}$/.test(context.location) &&
      path.endsWith('/' + context.location + '/')
        ? context.location
        : null,
    package_category: categories.includes(context.category ?? '') ? context.category : null,
    package_name: plans.includes(context.plan ?? '') ? context.plan : null,
    form_type: ['contact', 'meeting'].includes(context.form ?? '') ? context.form : null,
    cta_location: ['footer', 'hero', 'service', 'packages', 'blog', 'contact', 'other'].includes(
      context.position ?? '',
    )
      ? context.position
      : null,
    contact_method:
      event === 'whatsapp_click' || event === 'copy_whatsapp_message'
        ? 'whatsapp'
        : context.form
          ? 'form'
          : null,
    event_id: conversion ? context.id : null,
  };
}

const sent = new Set<string>();
export function once(id: string, storage?: Storage) {
  if (!uuid.test(id) || sent.has(id)) return false;
  sent.add(id);
  try {
    const key = 'sk-visual-studio:receipts';
    const now = Date.now();
    const stored = JSON.parse(storage?.getItem(key) ?? '[]');
    const list = stored.filter(
      (record: [string, number]) =>
        uuid.test(record[0]) && record[1] <= now && record[1] > now - 86400000,
    );
    if (list.some((record: [string, number]) => record[0] === id)) return false;
    storage?.setItem(key, JSON.stringify([...list.slice(-99), [id, now]]));
  } catch {
    /* In-memory guard still applies. */
  }
  return true;
}

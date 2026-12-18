import { whatsappBusinessNumber } from '../data/booking.js';
import { money } from '../data/packages.js';
import { whatsappDraftHref } from './contact.js';

/** @param {{name: string}} category @param {{name: string, monthly: number, setup: number}} plan */
export function packageEnquiryHref(category, plan) {
  const message = `Hi SK Visual Studio! I'm interested in your ${category.name} ${plan.name} package at ${money(plan.monthly)} per month + VAT, with a one-time setup fee of ${money(plan.setup)} + VAT. I'd like to discuss how this package could help my business.`;
  return whatsappDraftHref(whatsappBusinessNumber, message);
}

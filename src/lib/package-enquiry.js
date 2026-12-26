import { money } from '../data/packages.js';

/** @param {{name: string}} category @param {{name: string, monthly: number, setup: number}} plan */
export function packageEnquiryMessage(category, plan) {
  return `Hi SK Visual Studio! I'm interested in your ${category.name} ${plan.name} package at ${money(plan.monthly)} per month + VAT, with a one-time setup fee of ${money(plan.setup)} + VAT. I'd like to discuss how this package could help my business.`;
}

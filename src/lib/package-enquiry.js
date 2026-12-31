import { categories, money } from '../data/packages.js';
import { packageId } from './package-navigation.js';

/** @param {string} id */
export function packageSummary(id) {
  for (const category of categories) {
    const plan = category.plans.find((item) => packageId(category.id, item.name) === id);
    if (plan) {
      return `${category.name} ${plan.name} package at ${money(plan.monthly)} per month + VAT, with a one-time setup fee of ${money(plan.setup)} + VAT`;
    }
  }
  return '';
}

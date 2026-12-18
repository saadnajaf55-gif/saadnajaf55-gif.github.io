import { categories } from '../data/packages.js';
import { services } from '../data/services.js';
import { serviceDetails } from '../data/service-details.js';
import { marketAvailability, serviceLocationEntries } from '../data/service-locations.js';
import { serviceLocationHref } from '../data/navigation.js';

/** @param {string} id */
export function servicePackages(id) {
  return serviceDetails[id].packages.map(({ category, plan }) => {
    const group = categories.find(({ id }) => id === category);
    const item = group?.plans.find(({ name }) => name === plan);
    if (!group || !item) throw new Error(`Unknown package for service ${id}: ${category}/${plan}`);
    return { category: group, plan: item };
  });
}

/** @param {import('../data/service-locations.js').ServiceLocation[]} [entries] */
export function publishedLocationPages(entries = serviceLocationEntries) {
  const published = entries.filter(({ published }) => published === true);
  const seen = new Set();
  for (const entry of published) {
    if (
      !services.some(({ id }) => id === entry.service) ||
      !marketAvailability[entry.market]?.includes(entry.service)
    )
      throw new Error(`Service unavailable in market ${entry.market}`);
    const path = serviceLocationHref(entry.service, entry.location);
    if (seen.has(path)) throw new Error(`Duplicate service location ${path}`);
    seen.add(path);
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.location) ||
      !entry.title.trim() ||
      !entry.headline.trim() ||
      !entry.description.trim() ||
      entry.context.trim().length < 120 ||
      entry.examples.length < 2 ||
      entry.priorities.length < 2 ||
      entry.faqs.length < 2 ||
      !entry.source.label.trim() ||
      !entry.source.href.startsWith('https://') ||
      entry.examples.some((text) => text.trim().length < 35) ||
      entry.priorities.some((text) => text.trim().length < 20) ||
      entry.faqs.some(
        ({ question, answer }) => question.trim().length < 10 || answer.trim().length < 30,
      )
    )
      throw new Error(`Missing substantive local content for ${path}`);
  }
  for (const field of ['title', 'headline', 'description', 'context']) {
    const values = published.map((entry) =>
      String(entry[/** @type {'title'|'headline'|'description'|'context'} */ (field)])
        .trim()
        .toLowerCase(),
    );
    if (new Set(values).size !== values.length)
      throw new Error(`Duplicate service location ${field}`);
  }
  return published;
}

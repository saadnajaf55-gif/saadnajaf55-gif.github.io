import { describe, expect, it } from 'vitest';
import { services } from '../../src/data/services.js';
import { serviceDetails } from '../../src/data/service-details.js';
import { serviceLocationEntries, marketAvailability } from '../../src/data/service-locations.js';
import { publishedLocationPages, servicePackages } from '../../src/lib/service-pages.js';
import { serviceHref, serviceLocationHref } from '../../src/data/navigation.js';

describe('service publication', () => {
  it('has details and applicable package prices for every service', () => {
    expect(Object.keys(serviceDetails).sort()).toEqual(services.map(({ id }) => id).sort());
    for (const { id } of services) {
      expect(serviceHref(id)).toBe(`/services/${id}/`);
      expect(servicePackages(id).length).toBeGreaterThan(0);
    }
    expect(servicePackages('paid-advertising')[0].plan.monthly).toBe(179);
    expect(servicePackages('seo-ai-search')[0].plan.monthly).toBe(179);
  });

  it('publishes only explicitly approved, substantive combinations in marketed countries', () => {
    const published = publishedLocationPages(serviceLocationEntries);
    expect(published).toHaveLength(26);
    expect(
      new Set(published.map((entry) => serviceLocationHref(entry.service, entry.location))).size,
    ).toBe(26);
    for (const [location, market] of [
      ['london', 'uk'],
      ['new-york', 'usa'],
      ['toronto', 'canada'],
      ['sydney', 'australia'],
    ]) {
      const city = published.filter((entry) => entry.location === location);
      expect(city.map(({ service }) => service).sort()).toEqual(
        services.map(({ id }) => id).sort(),
      );
      expect(city.every((entry) => entry.market === market)).toBe(true);
    }
    expect(
      published.some(
        ({ service, location }) => service === 'branding-design' && location === 'new-york',
      ),
    ).toBe(true);
    expect(Object.keys(marketAvailability)).toEqual([
      'usa',
      'uk',
      'canada',
      'australia',
      'pakistan',
    ]);
    const sample = published[0];
    expect(publishedLocationPages([{ ...sample, published: false }])).toEqual([]);
    expect(() => publishedLocationPages([sample, sample])).toThrow(/duplicate/i);
    expect(() => publishedLocationPages([{ ...sample, context: '' }])).toThrow(/content/i);
    expect(() => publishedLocationPages([{ ...sample, context: 'Local services.' }])).toThrow(
      /content/i,
    );
    expect(() => publishedLocationPages([{ ...sample, market: 'unknown' }])).toThrow(/market/i);
  });
});

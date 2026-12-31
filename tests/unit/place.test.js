import { describe, expect, it } from 'vitest';
import { locations } from '../../src/data/location';
import { placeInText } from '../../src/lib/place.js';
import { serviceLocations } from '../../src/lib/service-markets';

describe('place names in copy', () => {
  it('adds an article only where the name needs one', () => {
    expect(placeInText('USA')).toBe('the USA');
    expect(placeInText('UK')).toBe('the UK');
    for (const name of ['Canada', 'Australia', 'Pakistan', 'London', 'New York'])
      expect(placeInText(name)).toBe(name);
  });

  it('keeps generated service pages natural and country titles within 60 characters', () => {
    for (const { entry, type } of serviceLocations) {
      const copy = JSON.stringify(entry);
      expect(copy).not.toMatch(/\bin (USA|UK)\b/);
      expect(copy).not.toMatch(/\bthe the\b/);
      if (type === 'Country') expect(entry.title.length, entry.title).toBeLessThanOrEqual(60);
    }
  });

  it('uses the same spelling of enquiry as the forms and buttons', () => {
    expect(JSON.stringify([locations, serviceLocations])).not.toMatch(/inquir/i);
  });
});

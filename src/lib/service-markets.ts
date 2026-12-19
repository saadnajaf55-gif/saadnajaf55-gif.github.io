import { locations } from '../data/location';
import { marketAvailability } from '../data/service-locations.js';
import { publishedLocationPages } from './service-pages.js';

export const serviceLocations = publishedLocationPages().map((entry) => {
  const market = locations.find(({ slug }) => slug === entry.market);
  if (!market) throw new Error(`Unknown service market ${entry.market}`);
  const city = market.cities.find(({ slug }) => slug === entry.location);
  const region = market.regions?.find(({ slug }) => slug === entry.location);
  const area = city ?? region ?? (market.slug === entry.location ? market : undefined);
  if (!area) throw new Error(`Unknown service location ${entry.location} in ${entry.market}`);
  const type = city ? 'City' : region ? 'AdministrativeArea' : 'Country';
  return { entry, market, area, type };
});

export function marketsForService(id: string) {
  return locations.filter((market) => marketAvailability[market.slug]?.includes(id));
}

export type ServiceLocationPage = (typeof serviceLocations)[number];

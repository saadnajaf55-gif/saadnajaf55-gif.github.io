import { locations, type LocalArea, type Market } from '../data/location.ts';
import { services } from '../data/services.js';
import { serviceDetails } from '../data/service-details.js';
import { marketAvailability, type ServiceLocation } from '../data/service-locations.js';
import { serviceLocationGuidance } from '../data/service-location-guidance.js';
import { serviceLocationHref } from '../data/navigation.js';
import { placeInText } from './place.js';
import { publishedLocationPages } from './service-pages.js';
import { siteName } from '../data/brand.js';

type LocationEntry = Omit<ServiceLocation, 'source'> & { source?: ServiceLocation['source'] };
type Service = (typeof services)[number];
type AreaType = 'Country' | 'City' | 'AdministrativeArea';

function locationContent(
  service: Service,
  market: Market,
  area: Market | LocalArea,
): LocationEntry {
  const guidance = serviceLocationGuidance[service.id];
  if (!guidance) throw new Error(`Missing location guidance for ${service.id}`);
  const place = placeInText(area.name);
  const goal = 'goal' in area ? area.goal : guidance.outcome;
  return {
    service: service.id,
    market: market.slug,
    location: area.slug,
    published: true,
    title: `${service.name} in ${place} | ${siteName}`,
    headline: `${service.name} for businesses in ${place}`,
    description: `${siteName} provides remote ${guidance.offer} for businesses in ${place} to help them ${goal}.`,
    context: `${area.guidance} ${guidance.context}`,
    priorities: [area.focus, ...guidance.priorities],
    examples: [
      `A business in ${place} looking to ${goal} could ${guidance.example}.`,
      guidance.secondExample,
    ],
    faqs: [
      {
        question: `Can you work with my business in ${place} remotely?`,
        answer: `Yes. We provide ${guidance.offer} remotely, using your approved business information and agreed project requirements. We coordinate communication and feedback online.`,
      },
      ...serviceDetails[service.id].faqs,
    ],
  };
}

export function marketsForService(id: string) {
  return locations.filter((market) => marketAvailability[market.slug]?.includes(id));
}

const approved = new Map(
  publishedLocationPages().map((entry) => [
    serviceLocationHref(entry.service, entry.location),
    entry,
  ]),
);

export const serviceLocations = locations.flatMap((market) => {
  const areas: { area: Market | LocalArea; type: AreaType }[] = [
    { area: market, type: 'Country' },
    ...market.cities.map((area) => ({ area, type: 'City' as const })),
    ...(market.regions ?? []).map((area) => ({ area, type: 'AdministrativeArea' as const })),
  ];
  return areas.flatMap(({ area, type }) =>
    services
      .filter(({ id }) => marketAvailability[market.slug]?.includes(id))
      .map((service) => {
        const path = serviceLocationHref(service.id, area.slug);
        const reviewed = approved.get(path);
        if (reviewed && reviewed.market !== market.slug)
          throw new Error(`Incorrect market for ${path}`);
        return { entry: reviewed ?? locationContent(service, market, area), market, area, type };
      }),
  );
});

const pagesByPath = new Map(
  serviceLocations.map((page) => [
    serviceLocationHref(page.entry.service, page.entry.location),
    page,
  ]),
);
if (pagesByPath.size !== serviceLocations.length)
  throw new Error('Duplicate service-location path');
for (const path of approved.keys()) {
  if (!pagesByPath.has(path))
    throw new Error(`Approved service location is missing from the catalogue: ${path}`);
}

export function serviceLocationPage(path: string) {
  return pagesByPath.get(path);
}

export type ServiceLocationPage = (typeof serviceLocations)[number];

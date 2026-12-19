export const servicesHref = '/services/';
export const packagesHref = '/packages/';
export const contactHref = '/contact/';
export const blogHref = '/blog/';

/** @param {string} service */
export const serviceHref = (service) => `${servicesHref}${service}/`;
/** @param {string} service @param {string} location */
export const serviceLocationHref = (service, location) => `${serviceHref(service)}${location}/`;

export const navigation = [
  { label: 'Services', href: servicesHref },
  { label: 'Packages', href: packagesHref },
  { label: 'Blog', href: blogHref },
  { label: 'Contact', href: contactHref },
];

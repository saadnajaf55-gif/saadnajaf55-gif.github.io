import { pathToFileURL } from 'node:url';
import { bookingHref } from '../src/data/booking.js';
import { services } from '../src/data/services.js';

export function scriptConfig() {
  const serviceNames = [...services.map(({ name }) => name), 'Not sure yet'];
  return [
    `const WHATSAPP_URL = ${JSON.stringify(bookingHref)};`,
    `const SERVICES = ${JSON.stringify(serviceNames)};`,
  ].join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(scriptConfig());

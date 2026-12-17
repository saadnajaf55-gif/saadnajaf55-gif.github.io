import { readdirSync } from 'node:fs';
import { sep } from 'node:path';

export function builtRoutes() {
  const routes = readdirSync('dist', { recursive: true })
    .filter((file) => file.endsWith('.html'))
    .map(
      (file) =>
        '/' +
        file
          .split(sep)
          .join('/')
          .replace(/(^|\/)index\.html$/, '$1'),
    );
  if (!routes.includes('/')) throw new Error('Build the site before testing quality');
  return routes;
}

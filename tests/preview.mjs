import { preview } from 'astro';

// Keep the server in Playwright's process group even when the CLI defaults to background mode.
await preview({ server: { host: '127.0.0.1', port: 4323 } });

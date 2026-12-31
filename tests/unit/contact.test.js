import { it, expect, vi } from 'vitest';
import { whatsappNumber, bookingHref, whatsappHref } from '../../src/data/booking.js';
import { submitEnquiry, followUpMessage } from '../../src/lib/contact.js';

const data = new URLSearchParams({ submissionId: 'test-id' });
const result = { saved: true, submissionId: 'test-id', reference: 'SK-1042' };
const endpoint = 'https://script.google.com/macros/s/example/exec';

it('confirms only a readable matching receipt and follows redirects with a simple POST', async () => {
  const post = vi.fn(async () => Response.json(result));
  expect(await submitEnquiry(endpoint, data, post)).toEqual(result);
  expect(post).toHaveBeenCalledWith(
    endpoint,
    expect.objectContaining({
      method: 'POST',
      body: data,
      redirect: 'follow',
      credentials: 'omit',
    }),
  );
  expect(followUpMessage(result.reference)).toBe(
    'Hi SK Visual Studio! I’ve submitted an enquiry. My reference is SK-1042.',
  );
});

it('treats opaque, malformed, mismatched and failed responses as uncertain', async () => {
  for (const response of [
    Response.error(),
    { ok: true, type: 'opaque', json: async () => result },
    Response.json({ saved: false, reason: 'uncertain' }),
    new Response('login'),
    Response.json({ ...result, submissionId: 'other' }),
    Response.json({ ...result, reference: '' }),
    Response.json(result, { status: 500 }),
  ]) {
    await expect(submitEnquiry(endpoint, data, async () => response)).rejects.toThrow();
  }
  await expect(
    submitEnquiry(endpoint, data, async () => {
      throw Error('timeout');
    }),
  ).rejects.toThrow();
});

it('builds the international chat URL with one encoded draft', () => {
  expect(whatsappNumber).toBe('+44 7884 594929');
  expect(bookingHref).toBe('https://wa.me/447884594929');
  const draft = followUpMessage('SK-1042', 'Branding & Design + VAT');
  const url = new URL(whatsappHref(draft));
  expect(url.searchParams.get('text')).toBe(draft);
  expect([...url.searchParams.keys()]).toEqual(['text']);
});

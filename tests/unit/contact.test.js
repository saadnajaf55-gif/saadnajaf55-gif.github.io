import { describe, expect, it } from 'vitest';
import { buildContactMessage, whatsappDraftHref } from '../../src/lib/contact.js';

describe('WhatsApp contact enquiry', () => {
  const enquiry = {
    name: '  Alex Khan ',
    email: 'alex@example.com',
    phone: '+44 123 456 789',
    service: 'Websites & Online Shops',
    message: 'A website for my café.\nCan we talk?',
  };

  it('formats all five fields into a readable message', () => {
    expect(buildContactMessage(enquiry)).toBe(
      'Hi SK Visual Studio! I would like to enquire about your services.\n\nName: Alex Khan\nEmail: alex@example.com\nPhone: +44 123 456 789\nService required: Websites & Online Shops\n\nMessage:\nA website for my café.\nCan we talk?',
    );
  });

  it('encodes Unicode, spaces and ampersands without changing the draft', () => {
    const message = buildContactMessage(enquiry);
    const link = new URL(whatsappDraftHref('441234567890', message));
    expect(link.origin).toBe('https://wa.me');
    expect(link.pathname).toBe('/441234567890');
    expect(link.searchParams.get('text')).toBe(message);
  });

  it('requires a direct international number to construct a dynamic link', () => {
    expect(whatsappDraftHref('', 'Hello')).toBeUndefined();
    expect(whatsappDraftHref('https://wa.me/message/example', 'Hello')).toBeUndefined();
  });
});

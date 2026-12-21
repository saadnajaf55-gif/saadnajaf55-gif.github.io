import { describe, expect, it } from 'vitest';
import { bookingFieldError, buildBookingMessage } from '../../src/lib/booking.js';
import { whatsappDraftHref } from '../../src/lib/contact.js';
import { whatsappBusinessNumber } from '../../src/data/booking.js';

const booking = {
  name: '  Alex Khan ',
  email: 'alex@example.com',
  phone: '+44 123 456 789',
  preferredTime: 'Tuesday, 3 pm GMT',
};

describe('meeting enquiry', () => {
  it('formats the four required fields and preserves the originating service context', () => {
    const message = buildBookingMessage(booking, 'Websites & Online Shops in London');
    expect(message).toContain(
      'Name: Alex Khan\nEmail: alex@example.com\nPhone: +44 123 456 789\nPreferred time to contact: Tuesday, 3 pm GMT',
    );
    expect(message).toContain('Interested in: Websites & Online Shops in London');
    const url = new URL(whatsappDraftHref(whatsappBusinessNumber, message));
    expect(url.pathname).toBe('/923144245331');
    expect(url.searchParams.get('text')).toBe(message);
  });

  it('rejects whitespace, malformed email and phone numbers, while accepting international formatting', () => {
    for (const field of Object.keys(booking)) expect(bookingFieldError(field, '  ')).toBeTruthy();
    expect(bookingFieldError('email', 'alex-at-example')).toBeTruthy();
    expect(bookingFieldError('phone', 'abc123')).toBeTruthy();
    expect(bookingFieldError('phone', '123')).toBeTruthy();
    for (const [field, value] of Object.entries(booking))
      expect(bookingFieldError(field, value)).toBe('');
  });
});

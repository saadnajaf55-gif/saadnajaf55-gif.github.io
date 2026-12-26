import { describe, expect, it } from 'vitest';
import { bookingFieldError, buildBookingMessage, meetingEnquiry } from '../../src/lib/booking.js';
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
  });

  it('maps meeting details to the existing enquiry fields without sending extra keys', () => {
    const data = new URLSearchParams(booking);
    const context = 'Websites & Online Shops in London';
    expect(Object.fromEntries(meetingEnquiry(data, context))).toEqual({
      name: booking.name,
      email: booking.email,
      phone: booking.phone,
      service: 'Websites & Online Shops',
      website: '',
      message: buildBookingMessage(booking, context),
    });
    expect(meetingEnquiry(data).get('service')).toBe('Not sure yet');
    expect(meetingEnquiry(data, 'Help choosing a package').get('message')).toContain(
      'Help choosing a package',
    );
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

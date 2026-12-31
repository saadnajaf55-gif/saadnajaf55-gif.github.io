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

  it('stays within the saved message limit when contact details are very long', () => {
    const data = new URLSearchParams({
      name: 'N'.repeat(120),
      email: 'e'.repeat(242) + '@example.com',
      phone: '+44 123 456 789',
      preferredTime: 'T'.repeat(120),
    });
    const context = 'SEO & AI Search in Newfoundland and Labrador';
    const enquiry = meetingEnquiry(data, context);
    expect(enquiry.get('message')).toBe(
      [
        'Hi SK Visual Studio! I would like to book a meeting.',
        '',
        'Preferred time to contact: ' + 'T'.repeat(120),
        'Interested in: ' + context,
      ].join('\n'),
    );
    expect(enquiry.get('name')).toBe(data.get('name'));
    expect(enquiry.get('email')).toBe(data.get('email'));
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

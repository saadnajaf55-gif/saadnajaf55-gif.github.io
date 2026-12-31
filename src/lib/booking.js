import { services } from '../data/services.js';

const messageLimit = 600;

/** @param {string} field @param {string} value */
export function bookingFieldError(field, value) {
  const input = value.trim();
  if (!input) return 'Please complete this field.';
  if (field === 'email' && !/^[^\s@]+@[^\s@]+$/.test(input)) return 'Enter a valid email address.';
  if (field === 'phone') {
    const digits = input.replace(/\D/g, '');
    if (!/^\+?[\d\s().-]+$/.test(input) || digits.length < 7 || digits.length > 15)
      return 'Enter a valid phone number, including the country code if applicable.';
  }
  return '';
}

/** @param {{name: string, email: string, phone: string, preferredTime: string}} booking @param {string} [context] */
export function buildBookingMessage(booking, context = '') {
  return [
    'Hi SK Visual Studio! I would like to book a meeting.',
    '',
    `Name: ${booking.name.trim()}`,
    `Email: ${booking.email.trim()}`,
    `Phone: ${booking.phone.trim()}`,
    `Preferred time to contact: ${booking.preferredTime.trim()}`,
    ...(context.trim() ? [`Interested in: ${context.trim()}`] : []),
  ].join('\n');
}

/** @param {URLSearchParams} fields @param {string} [context] */
export function meetingEnquiry(fields, context = '') {
  const booking = {
    name: fields.get('name') ?? '',
    email: fields.get('email') ?? '',
    phone: fields.get('phone') ?? '',
    preferredTime: fields.get('preferredTime') ?? '',
  };
  const service = services.find(
    ({ name }) => context === name || context.startsWith(name + ' in '),
  );
  const message = buildBookingMessage(booking, context);
  return new URLSearchParams({
    name: booking.name,
    email: booking.email,
    phone: booking.phone,
    website: '',
    service: service?.name ?? 'Not sure yet',
    // Long contact details can exceed the saved message limit. They have their own fields.
    message:
      message.length <= messageLimit
        ? message
        : message.replace(/\n\nName: .*\nEmail: .*\nPhone: .*/, '\n'),
  });
}

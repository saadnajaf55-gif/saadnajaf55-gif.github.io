export const whatsappNumber = '+44 7884 594929';
export const bookingHref = 'https://wa.me/' + whatsappNumber.replace(/\D/g, '');

/** @param {string} message */
export function whatsappHref(message) {
  return bookingHref + '?text=' + encodeURIComponent(message);
}

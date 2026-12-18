/** @param {{name: string, email: string, phone: string, service: string, message: string}} enquiry */
export function buildContactMessage(enquiry) {
  return [
    'Hi SK Visual Studio! I would like to enquire about your services.',
    '',
    `Name: ${enquiry.name.trim()}`,
    `Email: ${enquiry.email.trim()}`,
    `Phone: ${enquiry.phone.trim()}`,
    `Service required: ${enquiry.service.trim()}`,
    '',
    'Message:',
    enquiry.message.trim(),
  ].join('\n');
}

/** @param {string} number @param {string} message */
export function whatsappDraftHref(number, message) {
  if (!/^[1-9]\d{6,14}$/.test(number)) return undefined;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

import { track, refreshAttribution } from './measurement/runtime';
import { enableCopy } from './copy-message';
import { bookingHref } from '../data/booking.js';
import { followUpMessage, submitEnquiry } from './contact.js';

function hostedConfirmation(endpoint: string, data: URLSearchParams) {
  const post = document.createElement('form');
  post.method = 'post';
  post.action = endpoint;
  post.target = '_blank';
  post.rel = 'noopener noreferrer';
  post.hidden = true;
  for (const [name, value] of data) {
    const field = document.createElement('input');
    field.type = 'hidden';
    field.name = name;
    field.value = name === 'mode' ? 'html' : value;
    post.append(field);
  }
  document.body.append(post);
  post.submit();
  post.remove();
}

export function enableContactForm(
  form: HTMLFormElement,
  options: {
    validate?: (name: string, value: string) => string;
    prepare?: (data: URLSearchParams) => URLSearchParams;
  } = {},
) {
  const fields = form.querySelector('fieldset')!;
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const status = form.querySelector<HTMLElement>('[data-contact-status]')!;
  const result = form.querySelector<HTMLElement>('[data-contact-draft]')!;
  const retry = form.querySelector<HTMLElement>('[data-contact-retry]')!;
  const confirm = retry.querySelector('button')!;
  const draft = result.querySelector('textarea')!;
  const copy = result.querySelector<HTMLButtonElement>('[data-copy-message]')!;
  const link = result.querySelector('a')!;
  enableCopy(copy);
  let attempt: { signature: string; data: URLSearchParams; endpoint: string } | undefined;
  let pending = false;
  const formType = options.prepare ? 'meeting' : 'contact';
  const context = { form: formType } as const;
  if (formType === 'contact')
    fields.addEventListener('input', () => track('contact_form_start', context), { once: true });
  fields.addEventListener('invalid', () => track('enquiry_validation_error', context), true);

  fields.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
      event.target.setCustomValidity('');
    if (pending) return;
    result.hidden = retry.hidden = true;
    button.disabled = false;
    status.textContent = '';
    draft.value = '';
  });

  confirm.addEventListener('click', () => {
    if (attempt) {
      refreshAttribution(attempt.data, formType);
      hostedConfirmation(attempt.endpoint, attempt.data);
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (pending || !result.hidden) return;
    for (const field of fields.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input, textarea',
    )) {
      if (field.name === 'website') continue;
      const error =
        options.validate?.(field.name, field.value) ??
        (field.value.trim() ? '' : 'Please complete this field.');
      if (error) {
        field.setCustomValidity(error);
        field.reportValidity();
        return;
      }
    }
    const endpoint = form.dataset.enquiryUrl?.trim() ?? '';
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
      track('enquiry_submission_error', context);
      status.textContent =
        'The enquiry form is unavailable. Please contact us directly on WhatsApp.';
      retry.hidden = false;
      confirm.hidden = true;
      return;
    }
    const values = new URLSearchParams();
    for (const [name, value] of new FormData(form)) values.set(name, String(value).trim());
    const data = options.prepare?.(values) ?? values;
    const signature = data.toString();
    if (!attempt || attempt.signature !== signature || attempt.endpoint !== endpoint) {
      data.set('submissionId', crypto.randomUUID());
      data.set('mode', 'json');
      attempt = { signature, data, endpoint };
    }
    refreshAttribution(attempt.data, formType);
    pending = true;
    fields.disabled = true;
    retry.hidden = true;
    status.textContent = 'Sending your enquiry…';
    try {
      const receipt = await submitEnquiry(endpoint, attempt.data);
      if (receipt.saved) {
        track(formType === 'contact' ? 'generate_lead' : 'meeting_request_submitted', {
          ...context,
          service: attempt.data.get('service') ?? '',
          id: receipt.submissionId,
        });
        draft.value = followUpMessage(receipt.reference);
        result.hidden = false;
        status.textContent = `Enquiry received. Your reference is ${receipt.reference}.`;
      } else {
        track(
          receipt.reason === 'invalid' ? 'enquiry_validation_error' : 'enquiry_submission_error',
          context,
        );
        status.textContent =
          receipt.reason === 'limited'
            ? 'Too many enquiries. Please wait ten minutes before trying again.'
            : 'Check your details and try again. Use a valid email and a phone number with 7 to 15 digits.';
        confirm.hidden = true;
        retry.hidden = false;
      }
    } catch {
      track('enquiry_submission_error', context);
      status.textContent =
        'We couldn’t confirm receipt. Your details are still here. Retry with the same details or confirm with Google in a new tab.';
      confirm.hidden = false;
      retry.hidden = false;
    } finally {
      pending = false;
      fields.disabled = false;
      button.disabled = !result.hidden;
    }
    if (!form.isConnected) return;
    if (!result.hidden) {
      link.focus();
      window.open(bookingHref, '_blank', 'noopener,noreferrer');
    } else {
      button.focus();
    }
  });
  fields.disabled = false;
}

import { track } from './measurement/runtime';

export function enableCopy(button: HTMLButtonElement) {
  button.hidden = false;
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  status.className = 'block text-sm';
  button.after(status);
  button.closest('form')?.addEventListener('input', () => {
    status.textContent = '';
  });
  button.addEventListener('click', async () => {
    const container = button.parentElement!;
    const message = button.dataset.copyMessage || container.querySelector('textarea')!.value;
    try {
      await navigator.clipboard.writeText(message);
      status.textContent = 'Message copied.';
      track('copy_whatsapp_message');
    } catch {
      let field = container.querySelector('textarea');
      if (!field) {
        field = document.createElement('textarea');
        field.readOnly = true;
        field.rows = 5;
        field.className = 'w-full bg-transparent border rounded-md p-2';
        field.setAttribute('aria-label', 'Your WhatsApp message');
        status.after(field);
      }
      field.value = message;
      field.focus();
      field.select();
      status.textContent = 'Copy the selected text manually.';
    }
  });
}

import { expect } from '@playwright/test';

export const endpoint = 'https://script.google.com/macros/s/test/exec';
export const submitLabel = 'Send enquiry and continue to WhatsApp';

export async function mockEnquiries(page, respond = () => ({ saved: true, reference: 'SK-1042' })) {
  const submissions = [];
  await page.context().route('https://wa.me/**', (route) => route.fulfill({ body: 'Test chat' }));
  await page.context().route('https://script.google.com/**', async (route) => {
    const data = Object.fromEntries(new URLSearchParams(route.request().postData()));
    submissions.push(data);
    const result = await respond(data, submissions.length);
    if (!result) return route.abort();
    return route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: { submissionId: data.submissionId, ...result },
    });
  });
  return submissions;
}

export async function fillEnquiry(page) {
  const form = page.locator('[data-contact-form]');
  await form.evaluate((el, url) => (el.dataset.enquiryUrl = url), endpoint);
  await form.getByLabel('Name', { exact: true }).fill('Alex Khan');
  await form.getByLabel('Email', { exact: true }).fill('alex@example.com');
  await form.getByLabel('Phone number').fill('+44 123 456 789');
  const service = form.getByLabel('Service required');
  if (await service.count()) await service.selectOption({ label: 'Websites & Online Shops' });
  await form.getByLabel('Short message').fill('A website for my café.');
  await expect(form.getByRole('button', { name: submitLabel })).toBeEnabled();
  return form;
}

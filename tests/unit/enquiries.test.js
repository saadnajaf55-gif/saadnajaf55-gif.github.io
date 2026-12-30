import { describe, it, vi, expect } from 'vitest';
import { backend as createBackend } from '../support/apps-script.js';
import { services } from '../../src/data/services.js';

const input = {
  submissionId: '12a34212-ade1-45bc-bc26-48231948428a',
  name: '=Example',
  email: 'visitor@example.org',
  phone: '+44 123 456 789',
  service: 'Branding & Design',
  message: '=IMPORTXML("x","y")\nCafé & shop',
  website: '',
  mode: 'json',
};

function backend() {
  const app = createBackend(vi.fn);
  return { ...app, submit: (data = input) => app.submit(data) };
}

describe('Apps Script enquiry submission', () => {
  it('checks the selected tab before setup and preserves existing rows', () => {
    const { script, rows, tab, values, submit } = backend();
    submit();
    script.setupEnquiries_();
    expect(rows).toHaveLength(2);
    tab.sheetId = 123;
    expect(() => script.setupEnquiries_()).toThrow(/SHEET_TAB_ID/);
    expect(rows).toHaveLength(2);
    expect(values.update).toHaveBeenCalledTimes(1);
  });

  it('keeps owner operations private to the script editor', () => {
    const { script } = backend();
    expect(
      Object.keys(script).filter((key) => typeof script[key] === 'function' && !key.endsWith('_')),
    ).toEqual(['doPost']);
  });

  it('saves raw text once and sends a full email to the fixed inbox, including reply-to', () => {
    const { submit, rows, sendEmail, lock } = backend();
    const receipt = submit();
    expect(receipt).toMatchObject({
      saved: true,
      submissionId: input.submissionId,
      reference: expect.stringMatching(/^SK-/),
    });
    expect(rows).toHaveLength(2);
    expect(rows[1]).toEqual([
      input.submissionId,
      receipt.reference,
      expect.any(String),
      input.name,
      input.email,
      input.phone,
      input.service,
      input.message,
      'SENT',
    ]);
    expect(sendEmail).toHaveBeenCalledOnce();
    const mail = sendEmail.mock.calls[0][0];
    expect(mail).toMatchObject({ to: 'owner@example.org', replyTo: input.email });
    for (const value of [
      receipt.reference,
      input.name,
      input.email,
      input.phone,
      input.service,
      input.message,
    ])
      expect(mail.body).toContain(value);
    expect(submit()).toEqual(receipt);
    expect(submit({ ...input, mode: 'html' }).result).toEqual(receipt);
    expect(submit({ ...input, message: 'different' }).saved).toBe(false);
    expect(sendEmail).toHaveBeenCalledOnce();
    expect(rows).toHaveLength(2);
    expect(lock.releaseLock).toHaveBeenCalled();
  });

  it('rejects invalid inputs, unexpected fields and spam before writing', () => {
    const { submit, rows, sendEmail } = backend();
    for (const changes of [
      { name: ' ' },
      { email: 'bad' },
      { email: 'a@b.com\nBcc: x@y.com' },
      { phone: 'abc' },
      { service: 'Other' },
      { message: 'x'.repeat(601) },
      { message: ' ' },
      { website: 'spam' },
      { to: 'other@example.org' },
      { submissionId: 'bad' },
    ]) {
      expect(submit({ ...input, ...changes }).saved).toBe(false);
    }
    expect(rows).toHaveLength(1);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('retains a saved row after mail failure and retries only failed notifications', () => {
    const { submit, rows, sendEmail, script } = backend();
    sendEmail.mockImplementationOnce(() => {
      throw Error('quota');
    });
    const receipt = submit();
    expect(receipt.saved).toBe(true);
    expect(rows[1][8]).toBe('FAILED');
    expect(submit()).toEqual(receipt);
    expect(sendEmail).toHaveBeenCalledOnce();
    script.retryFailedNotifications_();
    script.retryFailedNotifications_();
    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(rows[1][8]).toBe('SENT');
    expect(rows).toHaveLength(2);
  });

  it('requires an acknowledged row before confirming or attempting mail', () => {
    const { submit, sendEmail, values } = backend();
    values.append.mockReturnValueOnce({ updates: { updatedRows: 0 } });
    expect(submit()).toMatchObject({ saved: false, reason: 'uncertain' });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('never acknowledges a failed write or repeats a possibly delivered notification', () => {
    const { submit, sendEmail, values, rows, script } = backend();
    values.append.mockImplementationOnce(() => {
      throw Error('write failure');
    });
    expect(submit().saved).toBe(false);
    expect(sendEmail).not.toHaveBeenCalled();
    values.update.mockImplementationOnce(() => {
      throw Error('unknown status');
    });
    expect(submit().saved).toBe(true);
    expect(rows[1][8]).toBe('SENDING');
    expect(submit().saved).toBe(true);
    script.retryFailedNotifications_();
    expect(sendEmail).toHaveBeenCalledOnce();
  });

  it('limits new submissions while allowing an identical retry', () => {
    const { submit, sendEmail, rows } = backend();
    for (const digit of ['1', '2', '3'])
      expect(
        submit({ ...input, submissionId: input.submissionId.slice(0, -1) + digit }).saved,
      ).toBe(true);
    expect(submit({ ...input, submissionId: input.submissionId.slice(0, -1) + '4' })).toMatchObject(
      { saved: false, reason: 'limited' },
    );
    expect(submit({ ...input, submissionId: input.submissionId.slice(0, -1) + '1' }).saved).toBe(
      true,
    );
    expect(sendEmail).toHaveBeenCalledTimes(3);
    expect(rows).toHaveLength(4);
  });

  it('accepts the complete current service catalogue', () => {
    for (const service of [...services.map(({ name }) => name), 'Not sure yet']) {
      expect(backend().submit({ ...input, service }).saved).toBe(true);
    }
  });
});

describe('CRM extension', () => {
  const tracking = {
    type: 'meeting',
    consent: 'granted',
    path: '/services/seo-ai-search/bournemouth/',
    market: 'uk',
    location: 'bournemouth',
    category: 'digital-marketing',
    plan: 'Starter',
    campaign: {
      first: {
        time: Date.now(),
        landing: '/services/',
        referrer: 'google.com',
        params: {
          gclid: 'abc123',
          utm_campaign: 'seo',
          keyword: 'seo bournemouth',
          campaignid: '1234',
        },
      },
    },
  };
  const request = { ...input, tracking: JSON.stringify(tracking) };
  it('migrates idempotently, preserves existing data and appends one RAW row across retries', () => {
    const { script, rows, submit, sendEmail, tab } = backend();
    submit();
    const before = structuredClone(rows);
    script.migrateCrm_();
    script.migrateCrm_();
    expect(tab.gridProperties.columnCount).toBe(44);
    expect(rows[0]).toHaveLength(44);
    expect(rows[0].slice(0, 9)).toEqual(before[0]);
    expect(rows[1]).toEqual(before[1]);
    const data = { ...request, submissionId: input.submissionId.slice(0, -1) + '7' };
    const result = submit(data);
    expect(result.saved).toBe(true);
    expect(submit({ ...data, mode: 'html' }).result).toEqual(result);
    expect(rows).toHaveLength(3);
    expect(sendEmail).toHaveBeenCalledTimes(2);
    const row = Object.fromEntries(rows[0].map((key, i) => [key, rows[2][i]]));
    expect(row).toMatchObject({
      'Lead status': 'New',
      'Enquiry type': 'meeting',
      'Target market': 'uk',
      'Selected package': 'Starter',
      GCLID: 'abc123',
      Keyword: 'seo bournemouth',
      Notification: 'SENT',
      Currency: '',
    });
    expect(rows[2]).toHaveLength(44);
    expect(sendEmail.mock.calls[1][0].body).not.toContain('abc123');
  });
  it('refuses occupied columns and wrong destinations', () => {
    const { script, rows, tab } = backend();
    rows[0].push('Internal notes');
    expect(() => script.migrateCrm_()).toThrow(/in use/);
    expect(rows[0][9]).toBe('Internal notes');
    tab.sheetId = 12;
    expect(() => script.migrateCrm_()).toThrow(/tab/);
  });
  it('rejects internal fields, invalid values and campaign data without permission', () => {
    const { submit, rows } = backend();
    for (const invalid of [
      { ...tracking, status: 'Won' },
      { ...tracking, consent: 'denied' },
      { ...tracking, path: '/contact/?name=private' },
      { ...tracking, category: '=1' },
      { ...tracking, plan: '@test' },
      ...['=1', '+123', 'a@example.org', 'a&b', '123456789'].map((keyword) => ({
        ...tracking,
        campaign: { first: { ...tracking.campaign.first, params: { keyword } } },
      })),
    ])
      expect(submit({ ...input, tracking: JSON.stringify(invalid) }).saved).toBe(false);
    expect(submit({ ...request, leadStatus: 'Won' }).saved).toBe(false);
    expect(rows).toHaveLength(1);
  });
  it('accepts legacy and denied submissions with no advertising details', () => {
    const { script, rows, submit } = backend();
    script.migrateCrm_();
    expect(submit().saved).toBe(true);
    expect(
      submit({
        ...input,
        submissionId: input.submissionId.slice(0, -1) + '8',
        tracking: JSON.stringify({ type: 'contact', consent: 'denied' }),
      }).saved,
    ).toBe(true);
    expect(rows[2][9]).toBe('contact');
    expect(rows[2][25]).toBe('');
    expect(rows[2][34]).toBe('denied');
  });
});

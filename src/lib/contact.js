/** @param {string} reference @param {string} [summary] */
export function followUpMessage(reference, summary) {
  if (summary)
    return `Hi SK Visual Studio! I’ve submitted an enquiry about your ${summary}. My reference is ${reference}.`;
  return `Hi SK Visual Studio! I’ve submitted an enquiry. My reference is ${reference}.`;
}

/** @param {string} endpoint @param {URLSearchParams} data @param {typeof fetch} [post] */
export async function submitEnquiry(endpoint, data, post = fetch) {
  const response = await post(endpoint, {
    method: 'POST',
    body: data,
    credentials: 'omit',
    redirect: 'follow',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || response.type === 'opaque') throw new Error('Unconfirmed response');
  const receipt = await response.json();
  if (receipt?.saved === false && ['invalid', 'limited'].includes(receipt.reason)) return receipt;
  if (
    receipt?.saved !== true ||
    receipt.submissionId !== data.get('submissionId') ||
    typeof receipt.reference !== 'string' ||
    !/^SK-[A-Z0-9]{4,32}$/.test(receipt.reference)
  ) {
    throw new Error('Unconfirmed receipt');
  }
  return receipt;
}

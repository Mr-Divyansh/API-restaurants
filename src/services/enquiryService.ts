import {EnquiryFormValues} from '../utils/validation';

export interface EnquirySubmissionResult {
  mode: 'preview';
  referenceCode: string;
  submittedAt: string;
  payload: EnquiryFormValues;
  note: string;
}

/**
 * Clean frontend integration boundary for future backend / API connection.
 * Until a backend endpoint is configured, submissions are validated and handled
 * transparently in preview mode without falsely claiming remote delivery.
 */
export async function submitEnquiryPreview(
  payload: EnquiryFormValues,
  endpoint?: string,
): Promise<EnquirySubmissionResult> {
  if (endpoint) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error('Unable to submit enquiry to the configured endpoint.');
    }
  }

  // Simulate realistic brief processing delay for UI feedback
  await new Promise((resolve) => setTimeout(resolve, 450));

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  return {
    mode: 'preview',
    referenceCode: `PREVIEW-${randomCode}`,
    submittedAt: new Date().toISOString(),
    payload,
    note: 'Preview mode active: Backend delivery is not connected yet. Your enquiry details have been validated and prepared for the API Devs integration stage.',
  };
}

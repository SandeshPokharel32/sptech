import type { EsewaFormPayload } from '@gadgethub/shared';

/** Builds and auto-submits the signed eSewa payment form (full-page redirect). */
export function submitEsewaForm(payload: EsewaFormPayload): void {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = payload.actionUrl;
  form.style.display = 'none';

  for (const [name, value] of Object.entries(payload.fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
}

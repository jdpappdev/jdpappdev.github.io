const contactForm = document.querySelector('#contact-form');
const status = document.querySelector('#contact-form-status');
const fallback = document.querySelector('#contact-draft-fallback');
const draftField = document.querySelector('#contact-draft');

contactForm?.addEventListener('input', () => {
  if (!fallback.hidden) fallback.hidden = true;
  status.textContent = '';
});

contactForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  fallback.hidden = true;
  status.textContent = '';
  if (!contactForm.reportValidity()) return;

  const recipient = contactForm.dataset.recipient;
  if (!recipient) {
    status.textContent = 'Email is not available yet. Please reach me on LinkedIn above.';
    return;
  }

  const fields = new FormData(contactForm);
  const name = String(fields.get('name') || '').trim();
  const email = String(fields.get('email') || '').trim();
  const interest = String(fields.get('interest') || '').trim();
  const message = String(fields.get('message') || '').trim();
  if (!name || !email || !message) {
    status.textContent = 'Please add your name, email, and a few details.';
    return;
  }

  const subject = interest ? `Portfolio inquiry: ${interest}` : 'Portfolio inquiry';
  const body = [
    'Hello Jade,',
    '',
    message,
    '',
    `Regarding: ${interest || 'General inquiry'}`,
    `From: ${name}`,
    `Reply to: ${email}`
  ].join('\n');

  if (event.submitter?.value === 'copy') {
    const draft = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(draft);
      status.textContent = 'Draft copied. Paste it into your email service to review and send.';
    } catch {
      draftField.value = draft;
      fallback.hidden = false;
      draftField.focus();
      draftField.select();
      status.textContent = 'Copy the selected draft and paste it into your email service.';
    }
    return;
  }

  if (event.submitter?.value === 'gmail') {
    const compose = new URL('https://mail.google.com/mail/');
    compose.search = new URLSearchParams({ view: 'cm', fs: '1', to: recipient, su: subject, body });
    const gmailTab = window.open('about:blank', '_blank');
    if (!gmailTab) {
      status.textContent = 'Gmail could not open in a new tab. Use Copy email draft to keep your message.';
      return;
    }
    gmailTab.opener = null;
    gmailTab.location.replace(compose.href);
    status.textContent = 'Review and send your draft in the Gmail tab.';
    return;
  }

  status.textContent = 'Your email app should open with this message. Review it and press Send there.';
  window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

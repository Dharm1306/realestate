function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendEmail({ to, subject, html }) {
  const from = process.env.EMAIL_FROM || 'FIND Real Estate <noreply@findrealestate.com>';

  if (process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Resend email failed: ${errText}`);
    }
    return { delivered: true, provider: 'resend' };
  }

  if (process.env.SENDGRID_API_KEY) {
    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: from.match(/<(.+)>/)?.[1] || from },
        subject,
        content: [{ type: 'text/html', value: html }],
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`SendGrid email failed: ${errText}`);
    }
    return { delivered: true, provider: 'sendgrid' };
  }

  if (process.env.NODE_ENV !== 'test') {
    console.log(JSON.stringify({ level: 'info', event: 'email_simulated', to, subject }));
  }
  return { delivered: false, provider: 'simulated' };
}

export async function sendWelcomeEmail({ name, email }) {
  return sendEmail({
    to: email,
    subject: 'Welcome to FIND Real Estate',
    html: `<h2>Welcome, ${escapeHtml(name)}!</h2><p>Your FIND Real Estate account is active. You can now save favorite properties and track tour inquiries.</p>`,
  });
}

export async function sendInquiryConfirmationEmail({ name, email, type }) {
  return sendEmail({
    to: email,
    subject: 'We received your FIND Real Estate inquiry',
    html: `<h2>Thank you, ${escapeHtml(name)}</h2><p>We received your <strong>${escapeHtml(type)}</strong> request. A certified FIND agent will reach out shortly.</p>`,
  });
}

export async function sendPaymentReceiptEmail({ name, email, totalAmount, reference, intentId }) {
  return sendEmail({
    to: email,
    subject: 'FIND Real Estate Payment Confirmation',
    html: `<h2>Payment Receipt</h2><p>Hi ${escapeHtml(name)}, we logged your payment of <strong>$${Number(totalAmount).toFixed(2)}</strong>.</p><p>Reference: ${escapeHtml(reference || 'N/A')}<br/>Transaction ID: ${escapeHtml(intentId)}</p>`,
  });
}

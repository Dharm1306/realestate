import crypto from 'node:crypto';

export async function createPaymentIntent({ amountCents, currency = 'usd', email, metadata = {} }) {
  if (process.env.STRIPE_SECRET_KEY) {
    const params = new URLSearchParams();
    params.set('amount', String(amountCents));
    params.set('currency', currency);
    params.set('receipt_email', email);
    params.set('automatic_payment_methods[enabled]', 'true');
    for (const [k, v] of Object.entries(metadata)) {
      params.set(`metadata[${k}]`, String(v));
    }

    const res = await fetch('https://api.stripe.com/v1/payment_intents', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || 'Stripe PaymentIntent creation failed');
    }
    return {
      provider: 'stripe',
      intentId: data.id,
      clientSecret: data.client_secret,
      status: 'pending',
    };
  }

  return {
    provider: 'simulated',
    intentId: `pi_sim_${crypto.randomBytes(12).toString('hex')}`,
    clientSecret: `sim_secret_${crypto.randomBytes(16).toString('hex')}`,
    status: 'succeeded',
  };
}

export function verifyStripeSignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader || !secret) return false;
  const parts = Object.fromEntries(
    String(signatureHeader)
      .split(',')
      .map((kv) => kv.split('='))
      .filter((pair) => pair.length === 2)
  );
  if (!parts.t || !parts.v1) return false;

  const signedPayload = `${parts.t}.${rawBody}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(parts.v1, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyHmacSignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signatureHeader).replace(/^sha256=/, ''), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

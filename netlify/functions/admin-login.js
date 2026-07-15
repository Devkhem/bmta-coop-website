const crypto = require('crypto');

const PENDING_MS = 5 * 60 * 1000; // 5 minutes to enter the Authenticator code

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const expected = process.env.ADMIN_PASSWORD || '';
  const secret = process.env.ADMIN_TOKEN_SECRET || '';
  const totpSecret = process.env.ADMIN_TOTP_SECRET || '';
  if (!expected || !secret || !totpSecret) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Server not configured' }) };
  }

  let password = '';
  try {
    password = String(JSON.parse(event.body || '{}').password || '');
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request' }) };
  }

  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!valid) {
    await new Promise((r) => setTimeout(r, 400)); // basic brute-force throttle
    return { statusCode: 401, body: JSON.stringify({ error: 'Invalid password' }) };
  }

  const expires = Date.now() + PENDING_MS;
  const sig = crypto.createHmac('sha256', secret).update('pending:' + expires).digest('hex');

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pending: expires + '.' + sig, expires })
  };
};

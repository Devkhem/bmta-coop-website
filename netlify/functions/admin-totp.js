const crypto = require('crypto');
const { verifyTOTP } = require('./_totp');

const SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const secret = process.env.ADMIN_TOKEN_SECRET || '';
  const totpSecret = process.env.ADMIN_TOTP_SECRET || '';
  if (!secret || !totpSecret) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Server not configured' }) };
  }

  let pending = '', code = '';
  try {
    const body = JSON.parse(event.body || '{}');
    pending = String(body.pending || '');
    code = String(body.code || '');
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request' }) };
  }

  const parts = pending.split('.');
  const pendingExpires = parseInt(parts[0] || '0', 10);
  const pendingSig = parts[1] || '';
  const expectedPendingSig = crypto.createHmac('sha256', secret).update('pending:' + pendingExpires).digest('hex');
  const pa = Buffer.from(pendingSig);
  const pb = Buffer.from(expectedPendingSig);
  const pendingValid = pa.length === pb.length && crypto.timingSafeEqual(pa, pb) && pendingExpires > Date.now();

  if (!pendingValid) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Login expired, please start over' }) };
  }

  if (!verifyTOTP(totpSecret, code)) {
    await new Promise((r) => setTimeout(r, 400)); // basic brute-force throttle
    return { statusCode: 401, body: JSON.stringify({ error: 'Invalid code' }) };
  }

  const expires = Date.now() + SESSION_MS;
  const sig = crypto.createHmac('sha256', secret).update('admin:' + expires).digest('hex');

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: expires + '.' + sig, expires })
  };
};

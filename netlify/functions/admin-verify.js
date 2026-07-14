const crypto = require('crypto');

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const secret = process.env.ADMIN_TOKEN_SECRET || '';
  if (!secret) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Server not configured' }) };
  }

  let token = '';
  try {
    token = String(JSON.parse(event.body || '{}').token || '');
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request' }) };
  }

  const parts = token.split('.');
  const expires = parseInt(parts[0] || '0', 10);
  const sig = parts[1] || '';
  const expectedSig = crypto.createHmac('sha256', secret).update('admin:' + expires).digest('hex');

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  const validSig = a.length === b.length && crypto.timingSafeEqual(a, b);
  const valid = validSig && expires > Date.now();

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ valid })
  };
};

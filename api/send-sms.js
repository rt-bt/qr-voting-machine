// Vercel Serverless Function: POST /api/send-sms
// Uses FAST2SMS_API_KEY stored securely in Vercel Environment Variables.
// Never commit or hardcode your API key in this file or any frontend code.

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const apiKey = process.env.FAST2SMS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      code: 'MISSING_API_KEY',
      error: 'FAST2SMS_API_KEY is not set in Vercel Environment Variables yet.',
    });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON body' });
    }
  }

  // Normalize Indian 10-digit mobile number (strips +91 / leading 0 / spaces / dashes)
  const rawPhone = String(body.phone || '').replace(/\D/g, '');
  const phone =
    rawPhone.length === 12 && rawPhone.startsWith('91')
      ? rawPhone.slice(2)
      : rawPhone.length === 11 && rawPhone.startsWith('0')
        ? rawPhone.slice(1)
        : rawPhone;

  if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({
      ok: false,
      error: 'Please enter a valid 10-digit Indian mobile number.',
    });
  }

  const safeName = String(body.voterName || 'Voter').replace(/[\r\n]+/g, ' ').trim().slice(0, 40);
  const safeSlip = String(body.slipNo || '').replace(/[^#\w-]/g, '').slice(0, 12);
  const safeHash = String(body.hash || '').replace(/[^#\w-]/g, '').slice(0, 20);
  const customTemplate = String(body.message || '').replace(/[\r\n]+/g, ' ').trim();

  // Secret Ballot guarantee: message confirms vote only — never includes candidate name/symbol
  const message = (
    customTemplate ||
    `Dear ${safeName}, your vote has been confirmed! Receipt: ${safeSlip} | Ref: ${safeHash}. Thank you for voting!`
  ).slice(0, 320);

  try {
    const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        Authorization: apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        route: 'q',
        message,
        numbers: phone,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.return === false) {
      const msg = Array.isArray(data.message)
        ? data.message.join(' ')
        : data.message || `Fast2SMS HTTP ${response.status}`;
      return res.status(502).json({ ok: false, error: msg });
    }

    return res.status(200).json({
      ok: true,
      requestId: data.request_id || null,
      maskedPhone: `+91 XXXXX-XX${phone.slice(-3)}`,
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: 'Could not reach Fast2SMS server. Please try again.',
    });
  }
};

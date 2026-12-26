// Vercel Serverless Function: POST /api/send-sms
// Powered by TextBee (https://app.textbee.dev/) using your Android phone SIM card.
// Required Vercel Env Var: TEXTBEE_API_KEY
// Optional Vercel Env Vars: TEXTBEE_DEVICE_ID, TEXTBEE_SIM_SLOT (0 or 1)

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const apiKey = (process.env.TEXTBEE_API_KEY || '').trim();
  const deviceId = (process.env.TEXTBEE_DEVICE_ID || '').trim();
  const simSlotRaw = (process.env.TEXTBEE_SIM_SLOT || '').trim();

  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      code: 'MISSING_API_KEY',
      error: 'TEXTBEE_API_KEY is not set in Vercel Environment Variables yet.',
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

  const rawCountryCode = String(body.countryCode || '91').replace(/\D/g, '') || '91';
  const rawPhone = String(body.phone || '').trim();
  const hasPlus = rawPhone.startsWith('+');
  let digits = rawPhone.replace(/\D/g, '');

  if (!hasPlus) {
    if (digits.length === 11 && digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    if (digits.length === 10 && rawCountryCode === '91') {
      digits = '91' + digits;
    } else if (digits.length >= 7 && digits.length <= 10 && !digits.startsWith(rawCountryCode)) {
      digits = rawCountryCode + digits;
    }
  }

  const isValidIndia = rawCountryCode === '91' && /^91[6-9]\d{9}$/.test(digits);
  const isValidIntl = digits.length >= 10 && digits.length <= 15 && /^[1-9]\d+$/.test(digits);

  if (!(isValidIndia || (hasPlus && isValidIntl) || (rawCountryCode !== '91' && isValidIntl))) {
    return res.status(400).json({
      ok: false,
      error: 'Please enter a valid mobile number (10-digit Indian number or +country code).',
    });
  }

  const recipient = '+' + digits;
  const maskedPhone = `+${digits.slice(0, digits.length - 10)} XXXXX-XX${digits.slice(-3)}`.trim();

  const safeName = String(body.voterName || 'Voter').replace(/[\r\n]+/g, ' ').trim().slice(0, 40);
  const safeSlip = String(body.slipNo || '').replace(/[^#\w-]/g, '').slice(0, 12);
  const safeHash = String(body.hash || '').replace(/[^#\w-]/g, '').slice(0, 20);
  const customMsg = String(body.message || '').trim();

  // Secret Ballot guarantee: confirms voting only — never reveals candidate choice
  const message = (
    customMsg ||
    `Dear ${safeName}, your vote has been confirmed! Receipt: ${safeSlip} | Ref: ${safeHash}. Thank you for voting!`
  ).slice(0, 480);

  const payload = {
    recipients: [recipient],
    message,
  };
  if (deviceId) payload.deviceId = deviceId;
  if (simSlotRaw === '0' || simSlotRaw === '1') {
    payload.simSlotIndex = Number(simSlotRaw);
  }

  try {
    const response = await fetch('https://api.textbee.dev/api/v1/gateway/send-sms', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    const okFlag = response.ok && (data.data?.success !== false) && (data.success !== false);

    if (!okFlag) {
      const msg =
        data.message ||
        data.error ||
        data.data?.message ||
        `TextBee HTTP ${response.status}`;
      return res.status(502).json({
        ok: false,
        error: Array.isArray(msg) ? msg.join(' ') : String(msg),
      });
    }

    return res.status(200).json({
      ok: true,
      smsBatchId: data.data?.smsBatchId || data.smsBatchId || null,
      statusMessage: data.data?.message || 'SMS added to queue for delivery.',
      maskedPhone,
    });
  } catch {
    return res.status(502).json({
      ok: false,
      error: 'Could not reach TextBee API server. Please try again.',
    });
  }
};

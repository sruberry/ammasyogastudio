const crypto = require('crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { sourceId, amountCents, locationId, note } = JSON.parse(event.body);

    const response = await fetch('https://squareup.com', {
      method: 'POST',
      headers: {
        'Square-Version': '2026-01-22',
        'Authorization': `Bearer ${process.env.SQUARE_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        source_id: sourceId,
        idempotency_key: crypto.randomUUID(),
        amount_money: {
          amount: amountCents,
          currency: 'USD'
        },
        location_id: locationId,
        note: note
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return {
        statusCode: 400,
        body: JSON.stringify({ success: false, error: data.errors?.[0]?.detail || 'Payment failed' })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, paymentId: data.payment.id })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: err.message })
    };
  }
};

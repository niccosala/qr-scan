const RESEND_ENDPOINT = 'https://api.resend.com/emails';

const requiredFields = [
  ['fullName', 'nome e cognome'],
  ['companyName', 'ragione sociale'],
  ['province', 'provincia'],
  ['phoneType', 'tipo telefono'],
  ['phone', 'telefono'],
  ['email', 'email'],
];

const validProvinceCodes = new Set([
  'AG',
  'AL',
  'AN',
  'AO',
  'AP',
  'AQ',
  'AR',
  'AT',
  'AV',
  'BA',
  'BG',
  'BI',
  'BL',
  'BN',
  'BO',
  'BR',
  'BS',
  'BT',
  'BZ',
  'CA',
  'CB',
  'CE',
  'CH',
  'CI',
  'CL',
  'CN',
  'CO',
  'CR',
  'CS',
  'CT',
  'CZ',
  'EN',
  'FC',
  'FE',
  'FG',
  'FI',
  'FM',
  'FR',
  'GE',
  'GO',
  'GR',
  'IM',
  'IS',
  'KR',
  'LC',
  'LE',
  'LI',
  'LO',
  'LT',
  'LU',
  'MB',
  'MC',
  'MD',
  'ME',
  'MI',
  'MN',
  'MO',
  'MS',
  'MT',
  'NA',
  'NE',
  'NO',
  'NU',
  'OG',
  'OR',
  'OT',
  'PA',
  'PC',
  'PD',
  'PE',
  'PG',
  'PI',
  'PN',
  'PO',
  'PR',
  'PT',
  'PU',
  'PV',
  'PZ',
  'RA',
  'RC',
  'RE',
  'RG',
  'RI',
  'RM',
  'RN',
  'RO',
  'SA',
  'SI',
  'SO',
  'SP',
  'SR',
  'SS',
  'SU',
  'SV',
  'TA',
  'TE',
  'TN',
  'TO',
  'TP',
  'TR',
  'TS',
  'TV',
  'UD',
  'VA',
  'VB',
  'VC',
  'VE',
  'VI',
  'VR',
  'VS',
  'VT',
  'VV',
]);

export async function onRequestPost({ request, env }) {
  try {
    const payload = await request.json();

    if (payload.website) {
      return jsonResponse({ ok: true }, 200);
    }

    const validationError = validatePayload(payload);
    if (validationError) {
      return jsonResponse({ error: validationError }, 400);
    }

    if (!env.RESEND_API_KEY || !env.MAIL_TO || !env.MAIL_FROM) {
      return jsonResponse({ error: 'Configurazione email mancante.' }, 500);
    }

    const emailResponse = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [env.MAIL_TO],
        reply_to: payload.email.trim(),
        subject: 'Promos Italia | Nuovo Lead',
        html: renderEmail(payload),
        text: renderPlainText(payload),
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error('Resend error:', errorText);
      return jsonResponse({ error: "Errore durante l'invio della mail." }, 502);
    }

    return jsonResponse({ ok: true }, 200);
  } catch (error) {
    console.error(error);
    return jsonResponse({ error: 'Richiesta non valida.' }, 400);
  }
}

export function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(),
  });
}

function validatePayload(payload) {
  for (const [field, label] of requiredFields) {
    if (!payload[field] || String(payload[field]).trim().length < 2) {
      return `Il campo ${label} e obbligatorio.`;
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
    return 'Inserisci una email valida.';
  }

  if (!/^[0-9+\s().-]{6,20}$/.test(payload.phone.trim())) {
    return 'Inserisci un numero di telefono valido.';
  }

  if (!['mobile', 'landline'].includes(payload.phoneType)) {
    return 'Seleziona cellulare o telefono fisso.';
  }

  if (!validProvinceCodes.has(payload.province.trim().toUpperCase())) {
    return 'Seleziona una provincia valida dalla lista.';
  }

  if (payload.extension && !/^[0-9]{1,8}$/.test(payload.extension.trim())) {
    return 'Inserisci un interno valido.';
  }

  return null;
}

function renderEmail(payload) {
  const rows = [
    ['Nome e cognome', payload.fullName],
    ['Ragione sociale', payload.companyName],
    ['Provincia azienda', payload.province.toUpperCase()],
    ['Tipo telefono', payload.phoneType === 'mobile' ? 'Cellulare' : 'Telefono fisso'],
    ['Numero di telefono', payload.phone],
    ...(payload.extension ? [['Interno', payload.extension]] : []),
    ['Email', payload.email],
  ];

  return `
    <div style="font-family: Arial, sans-serif; color: #18202a; line-height: 1.6;">
      <div>
        ${rows
          .map(
            ([label, value]) => `
              <p style="margin: 0 0 18px;">
                ${escapeHtml(label)}:<br>
                <b>${escapeHtml(String(value).trim())}</b>
              </p>
            `,
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderPlainText(payload) {
  return [
    'Nuovo contatto dal QR form',
    '',
    `Nome e cognome: ${payload.fullName.trim()}`,
    `Ragione sociale: ${payload.companyName.trim()}`,
    `Provincia azienda: ${payload.province.trim().toUpperCase()}`,
    `Tipo telefono: ${payload.phoneType === 'mobile' ? 'Cellulare' : 'Telefono fisso'}`,
    `Numero di telefono: ${payload.phone.trim()}`,
    ...(payload.extension ? [`Interno: ${payload.extension.trim()}`] : []),
    `Email: ${payload.email.trim()}`,
  ].join('\n');
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(),
    },
  });
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

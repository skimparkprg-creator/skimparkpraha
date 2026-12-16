// Objednávka dárkového voucheru z webu → odpověď do produkčního Google formuláře.
//
// Prohlížeč posílá údaje sem (stejná doména), tahle funkce je odešle do Google Forms
// a podle odpovědi Googlu pozná, jestli byla odpověď přijata. Další zpracování
// (řádek v listu „Objednávky“, platební e-mail, PDF voucher) dělá dál stávající
// Apps Script se spouštěčem „From form – On form submit“ (funkce onVoucherOrder).
//
// Nepotřebuje žádné tajné klíče.

const FORM_ID = '1FAIpQLSdRY3S5SuMLg99KURsOaCjfWrdPzqx5shcXh2IHsYmlYzeFbQ';
const FORM_URL = `https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`;

// ID polí v produkčním formuláři (z FB_PUBLIC_LOAD_DATA_ na stránce formuláře).
const FIELDS = {
  buyer: 'entry.1765257911',     // Vaše jméno a příjmení
  recipient: 'entry.23384547',   // Jméno a příjmení obdarovaného
  email: 'entry.1785988852',     // Váš e-mail
};

// Stejná pravidla jako ve formuláři: jméno na jednom řádku, 2–80 znaků; platný e-mail.
const NAME_RE = /^[^\r\n\u2028\u2029]{2,80}$/;
const EMAIL_RE = /^[^\s@"(),:;<>[\\\]]+@[^\s@"(),:;<>[\\\]]+\.[^\s@"(),:;<>[\\\]]{2,}$/;

const GOOGLE_TIMEOUT_MS = 20000;

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const clean = (v) => (typeof v === 'string' ? v.normalize('NFC').trim().replace(/\s+/g, ' ') : '');

export default async (req) => {
  if (req.method !== 'POST') return json(405, { ok: false, status: 'method' });

  let data;
  try {
    const raw = await req.text();
    if (raw.length > 4000) return json(413, { ok: false, status: 'invalid' });
    data = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, status: 'invalid' });
  }

  // Past na roboty: skryté pole, které člověk nevyplní. Nic neodesíláme.
  if (clean(data.website)) return json(200, { ok: true, status: 'accepted' });

  const buyer = clean(data.buyer);
  const recipient = clean(data.recipient);
  const email = clean(data.email);

  const errors = [];
  if (!NAME_RE.test(buyer)) errors.push('buyer');
  if (!NAME_RE.test(recipient)) errors.push('recipient');
  if (email.length > 254 || !EMAIL_RE.test(email)) errors.push('email');
  if (errors.length) return json(400, { ok: false, status: 'invalid', fields: errors });

  const body = new URLSearchParams({
    [FIELDS.buyer]: buyer,
    [FIELDS.recipient]: recipient,
    [FIELDS.email]: email,
  });

  let res;
  let text = '';
  try {
    res = await fetch(FORM_URL, {
      method: 'POST',
      body,
      headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      redirect: 'follow',
      signal: AbortSignal.timeout(GOOGLE_TIMEOUT_MS),
    });
    text = await res.text();
  } catch (err) {
    // Spojení spadlo nebo vypršel čas: Google mohl odpověď přijmout i nepřijmout.
    console.error('voucher-order: google request failed', err && err.name);
    return json(502, { ok: false, status: 'unknown' });
  }

  // Google odpovídá na /formResponse takto (ověřeno 16. 12. 2026):
  //  - 200 přímo na /formResponse = odpověď přijata (potvrzovací stránka; obsahuje
  //    i FB_PUBLIC_LOAD_DATA_, takže podle obsahu stránky se to rozlišit nedá),
  //  - 400 = odpověď neprošla kontrolou formuláře a nic se neuložilo.
  // Přesměrování jinam (např. uzavřený formulář /closedform nebo přihlášení Google)
  // za přijetí nepovažujeme.
  let finalPath = '';
  try { finalPath = new URL(res.url).pathname; } catch { /* prázdné */ }
  const closed = /closedform/i.test(res.url) || /closedform/i.test(text);
  console.log('voucher-order: google', res.status, finalPath.split('/').pop(), res.redirected ? 'redirected' : 'direct', text.length);

  if (res.status === 200 && !res.redirected && finalPath.endsWith(`/${FORM_ID}/formResponse`) && !closed) {
    return json(200, { ok: true, status: 'accepted' });
  }

  // 400 = Google odpověď odmítl (neprošla kontrolou formuláře) a nic neuložil.
  if (res.status === 400) {
    console.error('voucher-order: google rejected the answer');
    return json(422, { ok: false, status: 'rejected' });
  }

  // Cokoli jiného neumíme spolehlivě vyhodnotit.
  console.error('voucher-order: unexpected google response', res.status);
  return json(502, { ok: false, status: 'unknown' });
};

export const config = { path: '/api/voucher-order' };

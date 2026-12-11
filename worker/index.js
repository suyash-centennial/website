// Expert network submissions: POST /api/expert-network (multipart form data).
// Stores the CV and details in R2 (binding SUBMISSIONS) and, when the EMAIL binding is configured,
// sends a notification with the CV attached to NOTIFY_TO. All other requests are served from ./dist.

const MAX_CV = 10 * 1024 * 1024;
const CV_TYPES = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const FIELDS = ['name', 'email', 'role', 'linkedin', 'institutions', 'languages', 'message'];

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const clip = (v, n = 2000) => String(v ?? '').trim().slice(0, n);
const toBase64 = (buf) => {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

async function handleSubmission(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  const len = Number(request.headers.get('content-length') || 0);
  if (len > MAX_CV + 200 * 1024) return json({ ok: false, error: 'too_large' }, 413);

  let form;
  try { form = await request.formData(); } catch { return json({ ok: false, error: 'bad_form' }, 400); }

  // Honeypot: real visitors never fill this hidden field.
  if (clip(form.get('website'))) return json({ ok: true });

  const d = Object.fromEntries(FIELDS.map((k) => [k, clip(form.get(k), k === 'message' ? 4000 : 300)]));
  d.expertise = form.getAll('expertise').map((x) => clip(x, 80)).slice(0, 10);
  d.consent = form.get('consent') === 'on';
  const cv = form.get('cv');

  if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !d.consent) return json({ ok: false, error: 'required' }, 422);
  if (!cv || typeof cv === 'string' || !cv.size) return json({ ok: false, error: 'cv_missing' }, 422);
  const ext = (cv.name.split('.').pop() || '').toLowerCase();
  if (!CV_TYPES[ext]) return json({ ok: false, error: 'cv_type' }, 422);
  if (cv.size > MAX_CV) return json({ ok: false, error: 'cv_size' }, 413);

  const now = new Date();
  const slug = d.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'expert';
  const id = `${now.toISOString().slice(0, 10)}/${now.toISOString().slice(11, 19).replace(/:/g, '')}-${slug}-${crypto.randomUUID().slice(0, 6)}`;
  const cvKey = `expert-network/${id}/cv-${slug}.${ext}`;
  const buf = await cv.arrayBuffer();

  if (!env.SUBMISSIONS) return json({ ok: false, error: 'storage_unavailable' }, 503);
  await env.SUBMISSIONS.put(cvKey, buf, { httpMetadata: { contentType: CV_TYPES[ext], contentDisposition: `attachment; filename="cv-${slug}.${ext}"` } });
  const record = { submitted: now.toISOString(), ...d, cv: { key: cvKey, original_name: clip(cv.name, 200), size: cv.size } };
  await env.SUBMISSIONS.put(`expert-network/${id}/details.json`, JSON.stringify(record, null, 2), { httpMetadata: { contentType: 'application/json' } });

  if (env.EMAIL && env.NOTIFY_TO && env.NOTIFY_FROM) {
    const lines = [
      `New expert network submission (${now.toUTCString()})`, '',
      `Name: ${d.name}`, `Email: ${d.email}`, `Current role: ${d.role}`, `LinkedIn: ${d.linkedin}`,
      `Areas of expertise: ${d.expertise.join(', ')}`, `Institutional experience: ${d.institutions}`, `Working languages: ${d.languages}`,
      '', 'Message:', d.message || '(none)', '', `Stored in R2 as ${cvKey}`,
    ];
    try {
      await env.EMAIL.send({
        from: { email: env.NOTIFY_FROM, name: 'Centennial Advisory website' },
        to: env.NOTIFY_TO,
        replyTo: { email: d.email, name: d.name },
        subject: `Expert network: ${d.name}`,
        text: lines.join('\n'),
        attachments: cv.size <= 8 * 1024 * 1024 ? [{ content: toBase64(buf), filename: `cv-${slug}.${ext}`, type: CV_TYPES[ext], disposition: 'attachment' }] : [],
      });
    } catch (e) {
      // The submission is already stored; a failed notification should not fail the request.
      console.error('notification failed', e && e.message);
    }
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/expert-network' || url.pathname === '/api/expert-network/') return handleSubmission(request, env);
    return env.ASSETS.fetch(request);
  },
};

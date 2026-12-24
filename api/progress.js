// Progress sync API (Vercel Serverless + Upstash Redis / Vercel KV)
// Supports:
//   1. Google Sign-In (Authorization: Bearer <Google ID Token>) -> unified progress across all 11 courses
//   2. Legacy sync code (?code=...) -> backward-compatible bitstring storage

const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();

const VALID_COURSES = new Set([
  'sd-course-v2-progress',
  'lld-course-v2-progress',
  'joop-v2-progress',
  'jsb-v2-progress',
  'sd-course-progress',
  'sd-course-progress-hi',
  'lld-progress',
  'java-oops-progress',
  'javaint-progress',
  'hld-iv-progress',
  'lld-iv-progress',
]);

async function redisCmd(...args) {
  const resp = await fetch(URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  return resp.json();
}

async function verifyGoogleToken(idToken) {
  if (!idToken || idToken.length > 4096) return null;
  const resp = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
  );
  if (!resp.ok) return null;
  const info = await resp.json();
  if (!info || !info.sub) return null;
  if (info.email_verified !== 'true' && info.email_verified !== true) return null;
  if (GOOGLE_CLIENT_ID && info.aud !== GOOGLE_CLIENT_ID) return null;
  if (info.exp && Number(info.exp) * 1000 < Date.now()) return null;
  return {
    sub: String(info.sub),
    email: String(info.email || ''),
    name: String(info.name || info.email || 'Learner'),
    picture: String(info.picture || ''),
  };
}

function sanitizeCourseState(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (count >= 400) break;
    if (v === true && /^[a-zA-Z0-9_-]{1,80}$/.test(k)) {
      clean[k] = true;
      count++;
    }
  }
  return clean;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!URL || !TOKEN) return res.status(500).json({ error: 'Redis storage not configured' });

  // --- Mode 1: Google Authenticated Progress Sync ---
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const idToken = authHeader.slice(7).trim();
    const user = await verifyGoogleToken(idToken);
    if (!user) return res.status(401).json({ error: 'Invalid or expired Google token' });

    const redisKey = `sd:user:${user.sub}`;

    if (req.method === 'GET') {
      const { result } = await redisCmd('GET', redisKey);
      let doc = { courses: {}, updatedAt: null };
      if (result) {
        try {
          doc = JSON.parse(result);
        } catch {
          doc = { courses: {}, updatedAt: null };
        }
      }
      return res.status(200).json({
        user,
        courses: doc.courses || {},
        updatedAt: doc.updatedAt || null,
      });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const { result } = await redisCmd('GET', redisKey);
      let doc = { email: user.email, name: user.name, courses: {}, updatedAt: Date.now() };
      if (result) {
        try {
          const parsed = JSON.parse(result);
          if (parsed && typeof parsed === 'object') {
            doc = {
              email: user.email,
              name: user.name,
              courses: parsed.courses && typeof parsed.courses === 'object' ? parsed.courses : {},
              updatedAt: Date.now(),
            };
          }
        } catch {
          // start fresh if corrupted
        }
      }

      if (body.courseKey) {
        if (!VALID_COURSES.has(body.courseKey)) {
          return res.status(400).json({ error: 'Unknown courseKey' });
        }
        doc.courses[body.courseKey] = sanitizeCourseState(body.state);
      } else if (body.courses && typeof body.courses === 'object') {
        const merge = !!body.merge;
        for (const [cKey, cState] of Object.entries(body.courses)) {
          if (!VALID_COURSES.has(cKey)) continue;
          const incoming = sanitizeCourseState(cState);
          if (merge && doc.courses[cKey]) {
            doc.courses[cKey] = { ...sanitizeCourseState(doc.courses[cKey]), ...incoming };
          } else {
            doc.courses[cKey] = incoming;
          }
        }
      } else {
        return res.status(400).json({ error: 'Provide courseKey or courses payload' });
      }

      doc.updatedAt = Date.now();
      await redisCmd('SET', redisKey, JSON.stringify(doc));
      return res.status(200).json({
        ok: true,
        user,
        courses: doc.courses,
        updatedAt: doc.updatedAt,
      });
    }

    return res.status(405).end();
  }

  // --- Mode 2: Legacy sync code (?code=...) ---
  const code = (req.query.code || '').trim().toLowerCase();
  if (!/^[a-z0-9]{8,64}$/.test(code)) return res.status(400).json({ error: 'bad code' });

  if (req.method === 'GET') {
    const { result } = await redisCmd('GET', `sd:${code}`);
    return res.json({ bits: result || null });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const bits = String(body.bits || '');
    if (!/^[01]{1,500}$/.test(bits)) return res.status(400).json({ error: 'bad bits' });
    await redisCmd('SET', `sd:${code}`, bits);
    return res.json({ ok: true });
  }

  res.status(405).end();
}

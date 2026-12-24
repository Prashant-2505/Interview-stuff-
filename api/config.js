// Returns public client configuration for Google Sign-In.
// Set GOOGLE_CLIENT_ID in your Vercel Project Settings -> Environment Variables.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).end();
  return res.status(200).json({
    googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.VIETTEL_TTS_TOKEN;
  if (!token) {
    return res.status(500).json({ error: 'Missing VIETTEL_TTS_TOKEN' });
  }

  try {
    const { text, voice = 'hn-quynhanh', speed = 0.9 } = req.body || {};
    if (!text) return res.status(400).json({ error: 'Missing text' });

    const safeSpeed = Math.min(1.2, Math.max(0.8, Number(speed) || 0.9));

    const upstream = await fetch('https://viettelai.vn/tts/speech_synthesis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        voice,
        speed: safeSpeed,
        tts_return_option: 3,
        token,
        without_filter: false,
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return res.status(upstream.status).send(errText);
    }

    const arrayBuffer = await upstream.arrayBuffer();
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(Buffer.from(arrayBuffer));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
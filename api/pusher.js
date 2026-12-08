import Pusher from "pusher";

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true,
});

function normalizeCode(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  // Публічна конфігурація для підключення клієнтів (без секрета)
  if (req.method === "GET") {
    return res.status(200).json({
      key: process.env.PUSHER_KEY,
      cluster: process.env.PUSHER_CLUSTER,
    });
  }

  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const code = normalizeCode(body.code);
    const event = body.event;

    if (!code) return res.status(400).json({ error: "Не вказано код кімнати" });
    if (event !== "cmd" && event !== "state") {
      return res.status(400).json({ error: "Недозволена подія" });
    }

    await pusher.trigger(`ppt-${code}`, event, body.data || {});
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
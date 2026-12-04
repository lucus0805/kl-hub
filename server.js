const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const players = new Map();

app.get("/", (req, res) => {
  res.json({
    ok: true,
    service: "Lucus KL Hub API",
    version: "1.0.0"
  });
});

app.get("/healthz", (req, res) => {
  res.json({ ok: true });
});

app.post("/api/trade-farm/heartbeat", (req, res) => {
  const { job_id, player, role, receiver, place_id, job } = req.body || {};

  if (!job_id || !player || !role) {
    return res.status(400).json({ ok: false });
  }

  players.set(`${job_id}:${player.toLowerCase()}`, {
    job_id,
    player,
    role,
    receiver,
    place_id,
    job,
    updated_at: Date.now()
  });

  res.json({ ok: true });
});

app.get("/api/trade-farm/hub", (req, res) => {
  const jobId = String(req.query.job_id || "");

  const receiver = [...players.values()]
    .filter(p =>
      p.job_id === jobId &&
      p.role === "receiver" &&
      p.job &&
      p.place_id
    )
    .sort((a, b) => b.updated_at - a.updated_at)[0];

  if (!receiver || Date.now() - receiver.updated_at > 120000) {
    return res.json({ ok: false });
  }

  res.json({
    ok: true,
    place_id: receiver.place_id,
    job: receiver.job
  });
});

app.get("/api/trade-farm/config", (req, res) => {
  res.json({
    ok: true,
    trade_all: true,
    max_slots: 8,
    trade_cooldown_sec: 12,
    put_delay_sec: 0.12,
    invite_interval: 15
  });
});

app.post("/api/trade-farm/event", (req, res) => {
  console.log("[KL EVENT]", req.body || {});
  res.json({ ok: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`KL Hub API running on port ${PORT}`);
});

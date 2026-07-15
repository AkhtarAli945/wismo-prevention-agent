const express = require("express");
const router = express.Router();
const { runMonitoringCycle } = require("../services/agentService");

// POST /api/agent/run — manually trigger a monitoring cycle (useful for demos)
router.post("/run", async (req, res) => {
  try {
    const io = req.app.get("io");
    const summary = await runMonitoringCycle(io);
    res.json({ message: "Monitoring cycle complete", summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const cron = require("node-cron");
const { runMonitoringCycle } = require("../services/agentService");

/**
 * Starts the recurring monitoring cycle on the schedule defined by
 * AGENT_CRON_SCHEDULE (default: every 5 minutes). Pass the Socket.IO
 * instance so the agent can push live updates to the dashboard.
 */
function startAgentCron(io) {
  const schedule = process.env.AGENT_CRON_SCHEDULE || "*/5 * * * *";

  cron.schedule(schedule, async () => {
    console.log(`[cron] Running scheduled monitoring cycle (${new Date().toISOString()})`);
    try {
      await runMonitoringCycle(io);
    } catch (err) {
      console.error("[cron] Monitoring cycle failed:", err.message);
    }
  });

  console.log(`[cron] Agent monitoring scheduled: "${schedule}"`);
}

module.exports = { startAgentCron };

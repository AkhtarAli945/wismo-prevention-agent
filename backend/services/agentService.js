const Order = require("../models/Order");
const { draftDelayMessage } = require("./llmService");
const { sendNotification } = require("./notificationService");

const EXCEPTION_KEYWORDS = [
  "exception",
  "failed delivery",
  "returned to sender",
  "lost",
  "damaged",
  "customs hold",
  "address issue",
];

const STALE_HOURS_THRESHOLD = Number(process.env.STALE_HOURS_THRESHOLD || 48);

function calculateRiskScore(order) {
  const now = new Date();
  const hoursSinceUpdate = (now - new Date(order.lastStatusUpdate)) / (1000 * 60 * 60);
  const daysUntilExpected = (new Date(order.expectedDeliveryDate) - now) / (1000 * 60 * 60 * 24);
  const hasException = EXCEPTION_KEYWORDS.some((kw) =>
    (order.carrierStatusText || "").toLowerCase().includes(kw)
  );

  if (order.currentStatus === "delivered") return { score: "none", reason: "" };

  if (hasException) {
    return { score: "high", reason: `Carrier reported an exception: "${order.carrierStatusText}"` };
  }

  if (daysUntilExpected < -2) {
    return { score: "high", reason: `Order is ${Math.abs(Math.round(daysUntilExpected))} day(s) past its expected delivery date` };
  }

  if (daysUntilExpected < 0 || hoursSinceUpdate > STALE_HOURS_THRESHOLD * 1.5) {
    return { score: "medium", reason: daysUntilExpected < 0
      ? "Order has passed its expected delivery date with no delivery confirmation"
      : `No status update in over ${Math.round(hoursSinceUpdate)} hours` };
  }

  if (daysUntilExpected < 1 || hoursSinceUpdate > STALE_HOURS_THRESHOLD) {
    return { score: "low", reason: daysUntilExpected < 1
      ? "Expected delivery date is approaching with no recent update"
      : `Status hasn't updated in ${Math.round(hoursSinceUpdate)} hours` };
  }

  return { score: "none", reason: "" };
}

function computeNewEta(order, riskScore) {
  const base = new Date(order.expectedDeliveryDate);
  const extraDays = riskScore === "high" ? 4 : riskScore === "medium" ? 2 : 1;
  base.setDate(base.getDate() + extraDays);
  return base.toDateString();
}

async function runMonitoringCycle(io) {
  const orders = await Order.find({ currentStatus: { $ne: "delivered" } });

  const summary = { scanned: orders.length, flagged: 0, autoMessaged: 0, escalated: 0 };

  for (const order of orders) {
    const { score, reason } = calculateRiskScore(order);
    const previousScore = order.wismoRiskScore;
    const riskChanged = score !== previousScore;

    if (score === "none") {
      if (previousScore !== "none") {
        order.wismoRiskScore = "none";
        await order.save();
      }
      continue;
    }

    order.wismoRiskScore = score;
    summary.flagged += 1;

    if (riskChanged) {
      order.resolutionLog.push({
        action: "flagged",
        detail: reason,
        channel: "system",
      });
    }

    if (riskChanged && (score === "medium" || score === "high")) {
      const newEta = computeNewEta(order, score);

      const { message, source } = await draftDelayMessage({
        customerName: order.customerName,
        orderId: order.orderId,
        reason,
        newEta,
        riskLevel: score,
      });

      const sendResult = await sendNotification({
        to: order.customerEmail,
        phone: order.customerPhone,
        subject: `An update on your order #${order.orderId}`,
        message,
        orderId: order.orderId,
      });

      order.resolutionLog.push({
        action: "auto_message_sent",
        detail: `[${source}] ${message}`,
        channel: sendResult.channel,
      });
      summary.autoMessaged += 1;

      if (score === "medium") {
        order.currentStatus = "delayed";
      }
    }

    if (score === "high" && !order.escalated) {
      order.escalated = true;
      order.escalationReason = reason;
      order.currentStatus = "exception";
      order.resolutionLog.push({
        action: "escalated",
        detail: `Escalated to human ops queue: ${reason}`,
        channel: "system",
      });
      summary.escalated += 1;
    }

    await order.save();

    if (io) {
      io.emit("order_updated", { orderId: order.orderId, riskScore: order.wismoRiskScore, status: order.currentStatus });
    }
  }

  if (io) {
    io.emit("cycle_complete", { ...summary, timestamp: new Date() });
  }

  console.log(`[agentService] Cycle complete — scanned: ${summary.scanned}, flagged: ${summary.flagged}, messaged: ${summary.autoMessaged}, escalated: ${summary.escalated}`);
  return summary;
}

module.exports = { runMonitoringCycle, calculateRiskScore };
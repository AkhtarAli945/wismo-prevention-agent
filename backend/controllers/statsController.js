const Order = require("../models/Order");

// GET /api/stats
exports.getStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments({});
    const flaggedEver = await Order.countDocuments({ "resolutionLog.action": "flagged" });
    const autoMessaged = await Order.countDocuments({ "resolutionLog.action": "auto_message_sent" });
    const escalated = await Order.countDocuments({ escalated: true });
    const delivered = await Order.countDocuments({ currentStatus: "delivered" });

    const byRisk = await Order.aggregate([
      { $group: { _id: "$wismoRiskScore", count: { $sum: 1 } } },
    ]);

    const riskBreakdown = { none: 0, low: 0, medium: 0, high: 0 };
    byRisk.forEach((r) => { riskBreakdown[r._id] = r.count; });

    // "WISMO tickets prevented" — orders that were flagged/messaged proactively
    // and did NOT need human escalation (i.e., the agent handled it).
    const preventedCount = await Order.countDocuments({
      "resolutionLog.action": "auto_message_sent",
      escalated: false,
    });

    const autoResolutionRate = autoMessaged > 0
      ? Math.round((preventedCount / autoMessaged) * 100)
      : 0;

    res.json({
      totalOrders,
      flaggedEver,
      autoMessaged,
      escalated,
      delivered,
      riskBreakdown,
      wismoTicketsPrevented: preventedCount,
      autoResolutionRate,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

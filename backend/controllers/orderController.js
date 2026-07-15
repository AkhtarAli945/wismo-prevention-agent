const Order = require("../models/Order");
const { faker } = require("@faker-js/faker");

// GET /api/orders?status=&risk=
exports.getOrders = async (req, res) => {
  try {
    const { status, risk } = req.query;
    const filter = {};
    if (status) filter.currentStatus = status;
    if (risk) filter.wismoRiskScore = risk;

    const orders = await Order.find(filter).sort({ updatedAt: -1 });
    res.json({ count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/orders/:id  (by orderId, e.g. WM-10001)
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.id });
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/orders/escalations/queue
exports.getEscalationQueue = async (req, res) => {
  try {
    const orders = await Order.find({ escalated: true }).sort({ updatedAt: -1 });
    res.json({ count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/orders/:id/resolve  — human marks an escalated order as resolved
exports.resolveOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.id });
    if (!order) return res.status(404).json({ error: "Order not found" });

    order.escalated = false;
    order.wismoRiskScore = "none";
    order.currentStatus = req.body.newStatus || "shipped";
    order.lastStatusUpdate = new Date();
    order.resolutionLog.push({
      action: "resolved_by_human",
      detail: req.body.note || "Manually resolved by ops team",
      channel: "system",
    });

    await order.save();
    const io = req.app.get("io");
    if (io) io.emit("order_updated", { orderId: order.orderId, riskScore: order.wismoRiskScore, status: order.currentStatus });

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/orders/seed  — regenerate mock data via API (small default count for quick demo resets)
exports.seedOrders = async (req, res) => {
  try {
    const count = Number(req.body.count) || 40;
    await Order.deleteMany({});

    const CARRIERS = ["TCS", "Leopards Courier", "FedEx", "DHL", "Aramex", "Blue Dart"];
    const orders = [];
    for (let i = 0; i < count; i++) {
      const daysAgo = faker.number.int({ min: 0, max: 14 });
      const orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - daysAgo);
      const expectedDeliveryDate = new Date(orderDate);
      expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + faker.number.int({ min: 3, max: 7 }));

      orders.push({
        orderId: `WM-${10000 + i}`,
        customerName: faker.person.fullName(),
        customerEmail: faker.internet.email().toLowerCase(),
        customerPhone: faker.phone.number(),
        orderDate,
        expectedDeliveryDate,
        currentStatus: daysAgo > 10 ? "delivered" : "processing",
        carrier: faker.helpers.arrayElement(CARRIERS),
        trackingNumber: faker.string.alphanumeric(12).toUpperCase(),
        carrierStatusText: "In transit",
        lastStatusUpdate: new Date(),
        wismoRiskScore: "none",
        orderValue: faker.number.int({ min: 15, max: 400 }),
        itemsSummary: `${faker.number.int({ min: 1, max: 4 })}x ${faker.commerce.productName()}`,
        resolutionLog: [{ action: "flagged", detail: "Order created", channel: "system" }],
      });
    }

    await Order.insertMany(orders);
    res.json({ inserted: orders.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
